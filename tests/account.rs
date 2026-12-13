use app::models::{Address, Coupon, DiscountType, FulfillmentStatus, Order, OrderItem, PaymentStatus, Product, User};
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

fn checkout_form() -> Vec<(&'static str, String)> {
    vec![
        ("customer_name", "Nimal Perera".to_owned()),
        ("customer_email", "nimal@example.com".to_owned()),
        ("phone", "0771234567".to_owned()),
        ("address_line", "12 Galle Road".to_owned()),
        ("city", "Colombo".to_owned()),
        ("district", "Colombo".to_owned()),
        ("payment_method", "cod".to_owned()),
    ]
}

async fn product_with_stock() -> laravel::Result<Product> {
    Product::factory()
        .state(|p, _| p.price(Decimal::from(1000)).stock(10))
        .create()
        .await
}

fn address_form() -> Vec<(&'static str, String)> {
    vec![
        ("label", "Home".to_owned()),
        ("full_name", "Nimal Perera".to_owned()),
        ("phone", "0771234567".to_owned()),
        ("address_line", "12 Galle Road".to_owned()),
        ("city", "Colombo".to_owned()),
        ("district", "Colombo".to_owned()),
        ("is_default", "true".to_owned()),
    ]
}

#[laravel::test]
async fn guests_are_redirected_from_the_customer_dashboard(app: Application) -> laravel::Result<()> {
    app.get("/account").await.assert_redirect_to("/login");
    app.get("/account/addresses").await.assert_redirect_to("/login");
    app.get("/account/wishlist").await.assert_redirect_to("/login");
    Ok(())
}

#[laravel::test]
async fn customers_can_manage_their_own_addresses(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other = User::factory().create().await?;

    app.post("/account/addresses")
        .acting_as(&user)
        .form(address_form())
        .await
        .assert_redirect();

    let address = Address::query().first_or_fail().await?;
    assert_eq!(address.user_id, user.id);
    assert!(address.is_default);

    // Another customer cannot touch this address.
    let mut changed = address_form();
    changed.retain(|(key, _)| *key != "city");
    changed.push(("city", "Kandy".to_owned()));
    app.patch(format!("/account/addresses/{}", address.id))
        .acting_as(&other)
        .form(changed)
        .await
        .assert_not_found();
    app.delete(format!("/account/addresses/{}", address.id))
        .acting_as(&other)
        .await
        .assert_not_found();

    app.assert_model_exists(&address).await;

    // The owner can delete it.
    app.delete(format!("/account/addresses/{}", address.id))
        .acting_as(&user)
        .await
        .assert_redirect();
    app.assert_model_missing(&address).await;

    Ok(())
}

#[laravel::test]
async fn customers_can_toggle_their_wishlist(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let product = product_with_stock().await?;

    app.post("/wishlist/toggle")
        .acting_as(&user)
        .form([("product_id", product.id.to_string())])
        .await
        .assert_redirect();
    app.assert_database_has(
        "wishlist_items",
        json!({ "user_id": user.id, "product_id": product.id }),
    )
    .await;

    app.post("/wishlist/toggle")
        .acting_as(&user)
        .form([("product_id", product.id.to_string())])
        .await
        .assert_redirect();
    app.assert_database_missing(
        "wishlist_items",
        json!({ "user_id": user.id, "product_id": product.id }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn logged_in_customers_can_review_products(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let product = product_with_stock().await?;

    app.post("/reviews")
        .acting_as(&user)
        .form([
            ("product_id", product.id.to_string()),
            ("rating", "5".to_owned()),
            ("title", "Excellent".to_owned()),
            ("body", "Exactly as described, fast delivery.".to_owned()),
        ])
        .await
        .assert_redirect();

    app.assert_database_has("reviews", json!({ "product_id": product.id, "rating": 5 }))
        .await;

    // The review shows on the product page with its rating summary.
    app.get(format!("/products/{}", product.slug))
        .await
        .assert_ok()
        .assert_see("Exactly as described");

    Ok(())
}

#[laravel::test]
async fn coupon_codes_discount_the_checkout_total(app: Application) -> laravel::Result<()> {
    let product = product_with_stock().await?;
    let coupon = Coupon::factory()
        .state(|c, _| {
            c.code("WELCOME10")
                .discount_type(DiscountType::Percent)
                .discount_value(Decimal::from(10))
                .is_active(true)
        })
        .create()
        .await?;

    app.post("/checkout")
        .with_session(json!({
            "cart": [{ "product_id": product.id, "quantity": 2 }],
            "coupon_code": "WELCOME10"
        }))
        .form(checkout_form())
        .await
        .assert_redirect();

    let order = Order::query().first_or_fail().await?;
    // Subtotal Rs 2,000 - 10% (Rs 200) + Rs 300 Colombo delivery.
    assert_eq!(order.discount, Decimal::from(200));
    assert_eq!(order.coupon_code.as_deref(), Some("WELCOME10"));
    assert_eq!(order.total, Decimal::from(2100));

    let coupon = Coupon::find_or_fail(coupon.id).await?;
    assert_eq!(coupon.times_used, 1);

    Ok(())
}

async fn order_for(user: &User, product: &Product) -> laravel::Result<Order> {
    let user_id = user.id;
    let order = Order::factory().state(move |o, _| o.user_id(user_id)).create().await?;
    let (product_id, product_name, sku) = (product.id, product.name.clone(), product.sku.clone());
    OrderItem::factory()
        .state(move |i, _| {
            i.order_id(order.id)
                .product_id(product_id)
                .product_name(product_name.clone())
                .sku(sku.clone())
                .quantity(2)
        })
        .create()
        .await?;
    Ok(order)
}

#[laravel::test]
async fn customers_can_reorder_and_view_their_invoice(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let stranger = User::factory().create().await?;
    let product = product_with_stock().await?;
    let order = order_for(&user, &product).await?;

    // Invoice is private to the owner.
    app.get(format!("/orders/{}/invoice", order.order_number))
        .acting_as(&stranger)
        .await
        .assert_not_found();
    app.get(format!("/orders/{}/invoice", order.order_number))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_see(&order.order_number);

    // Reordering puts the items back into the cart.
    let response = app
        .post(format!("/orders/{}/reorder", order.order_number))
        .acting_as(&user)
        .await;
    response.assert_redirect_to("/cart");

    app.get("/cart")
        .acting_as(&user)
        .with_cookies_from(&response)
        .await
        .assert_ok()
        .assert_see(&product.name);

    Ok(())
}

#[laravel::test]
async fn admin_status_changes_notify_the_customer(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let admin = User::factory().admin().create().await?;
    let product = product_with_stock().await?;
    let order = order_for(&user, &product).await?;

    app.patch(format!("/admin/orders/{}", order.id))
        .acting_as(&admin)
        .form([("payment_status", "cod_pending"), ("fulfillment_status", "confirmed")])
        .await
        .assert_redirect();

    let order = Order::find_or_fail(order.id).await?;
    assert_eq!(order.fulfillment_status, FulfillmentStatus::Confirmed);
    assert_eq!(order.payment_status, PaymentStatus::CodPending);

    app.assert_database_has("notifications", json!({ "user_id": user.id, "order_id": order.id }))
        .await;

    Ok(())
}
