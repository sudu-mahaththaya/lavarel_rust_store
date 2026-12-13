use app::models::{Order, PaymentMethod, PaymentStatus, Product, User};
use laravel::http::client::Attachment;
use laravel::numeric::Decimal;
use laravel::storage;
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
    create_product(Decimal::from(1000), 10).await
}

async fn create_product(price: Decimal, stock: i64) -> laravel::Result<Product> {
    let product = Product::factory()
        .state(move |p, _| p.price(price.clone()).stock(stock))
        .create()
        .await?;
    Ok(product)
}

#[laravel::test]
async fn guests_can_checkout_with_cash_on_delivery(app: Application) -> laravel::Result<()> {
    let product = product_with_stock().await?;

    app.post("/checkout")
        .with_session(json!({
            "cart": [{ "product_id": product.id, "quantity": 2 }]
        }))
        .form(checkout_form())
        .await
        .assert_redirect();

    let order = Order::query().first_or_fail().await?;
    assert_eq!(order.payment_method, PaymentMethod::Cod);
    assert_eq!(order.payment_status, PaymentStatus::CodPending);
    assert_eq!(order.phone, "0771234567");
    assert_eq!(order.district, "Colombo");
    // 2 x Rs 1,000 + Rs 300 Colombo delivery
    assert_eq!(order.total, Decimal::from(2300));

    let product = Product::find_or_fail(product.id).await?;
    assert_eq!(product.stock, 8);

    app.assert_database_has("order_items", json!({ "order_id": order.id, "quantity": 2 }))
        .await;

    Ok(())
}

#[laravel::test]
async fn bank_transfer_checkout_can_upload_a_receipt(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("local")?;
    let product = create_product(Decimal::from(2000), 5).await?;

    let mut form = checkout_form();
    form.retain(|(key, _)| *key != "payment_method");
    form.push(("payment_method", "bank_transfer".to_owned()));
    form.push(("bank_reference", "FT123456".to_owned()));

    app.post("/checkout")
        .with_session(json!({
            "cart": [{ "product_id": product.id, "quantity": 1 }]
        }))
        .attach("receipt", Attachment::fake_image("receipt.png", 32, 32))
        .form(form)
        .await
        .assert_redirect();

    let order = Order::query().first_or_fail().await?;
    assert_eq!(order.payment_method, PaymentMethod::BankTransfer);
    assert_eq!(order.payment_status, PaymentStatus::ReceiptUploaded);
    assert!(order.receipt_path.is_some());
    assert_eq!(order.bank_reference.as_deref(), Some("FT123456"));

    Ok(())
}

#[laravel::test]
async fn bank_transfer_customer_can_upload_a_receipt_later(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("local")?;
    let order = Order::factory().bank_transfer().create().await?;

    app.post(format!("/orders/{}/receipt", order.order_number))
        .form([("token", &order.access_token)])
        .attach("receipt", Attachment::fake_image("slip.png", 32, 32))
        .await
        .assert_redirect();

    let order = Order::find_or_fail(order.id).await?;
    assert_eq!(order.payment_status, PaymentStatus::ReceiptUploaded);
    assert!(order.receipt_path.is_some());

    Ok(())
}

#[laravel::test]
async fn checkout_rejects_an_invalid_phone_number(app: Application) -> laravel::Result<()> {
    let product = create_product(Decimal::from(1000), 10).await?;

    let mut form = checkout_form();
    form.retain(|(key, _)| *key != "phone");
    form.push(("phone", "12345".to_owned()));

    app.post("/checkout")
        .from("/checkout")
        .with_session(json!({
            "cart": [{ "product_id": product.id, "quantity": 1 }]
        }))
        .form(form)
        .await
        .assert_redirect_back_with_errors(&["phone"]);

    app.assert_database_count("orders", 0).await;

    Ok(())
}

#[laravel::test]
async fn only_admins_can_create_products(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let admin = User::factory().admin().create().await?;

    let form = [
        ("name", "Test Product"),
        ("sku", "LK-TEST-1"),
        ("price", "1500"),
        ("stock", "3"),
        ("is_active", "true"),
    ];

    app.post("/admin/products")
        .acting_as(&user)
        .form(form)
        .await
        .assert_forbidden();

    app.post("/admin/products")
        .acting_as(&admin)
        .form(form)
        .await
        .assert_redirect_to("/admin/products");

    app.assert_database_has("products", json!({ "sku": "LK-TEST-1" })).await;

    Ok(())
}

#[laravel::test]
async fn the_seeder_creates_the_lk_catalogue(app: Application) -> laravel::Result<()> {
    app.seed(app::seeders::database).await;

    app.assert_database_has("users", json!({ "email": "admin@kdxstore.lk", "is_admin": true }))
        .await;
    app.assert_database_count("categories", 4).await;
    app.assert_database_count("products", 8).await;

    Ok(())
}

#[laravel::test]
async fn guests_are_redirected_from_admin(app: Application) -> laravel::Result<()> {
    app.get("/admin/orders").await.assert_redirect_to("/login");
    Ok(())
}
