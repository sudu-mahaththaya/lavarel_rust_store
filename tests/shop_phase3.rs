use app::models::{Category, NewsletterSubscriber, Product, Review, User};
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

async fn make_product(name: &str, price: i64, compare: Option<i64>, stock: i64) -> laravel::Result<Product> {
    make_product_offer(name, price, compare, stock, false).await
}

async fn make_product_offer(
    name: &str,
    price: i64,
    compare: Option<i64>,
    stock: i64,
    is_offer: bool,
) -> laravel::Result<Product> {
    let name = name.to_owned();
    Product::factory()
        .state(move |p, _| {
            p.name(name.clone())
                .price(Decimal::from(price))
                .compare_at_price(compare.map(Decimal::from))
                .stock(stock)
                .is_active(true)
                .is_offer(is_offer)
        })
        .create()
        .await
}

#[laravel::test]
async fn shop_filters_by_price_and_sale(app: Application) -> laravel::Result<()> {
    make_product("Cheap Mug", 500, None, 5).await?;
    make_product_offer("Fancy Lamp", 4000, Some(8000), 5, true).await?;
    make_product_offer("Plain Box", 2000, Some(4000), 0, false).await?;

    // Price range excludes the cheap mug.
    app.get("/?min_price=1000&max_price=5000")
        .await
        .assert_ok()
        .assert_see("Fancy Lamp")
        .assert_dont_see("Cheap Mug");

    // Offers are admin-decided: only the flagged product appears, even though
    // Plain Box also has a compare-at discount.
    app.get("/?on_sale=true")
        .await
        .assert_ok()
        .assert_see("Fancy Lamp")
        .assert_dont_see("Plain Box")
        .assert_dont_see("Cheap Mug");

    // In stock hides the sold-out box.
    app.get("/?in_stock=true")
        .await
        .assert_ok()
        .assert_dont_see("Plain Box");

    Ok(())
}

#[laravel::test]
async fn shop_sorts_by_rating_and_shows_stars(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let loved = make_product("Loved Kettle", 3000, None, 5).await?;
    make_product("Meh Kettle", 3000, None, 5).await?;

    Review::factory()
        .state(move |r, _| r.user_id(user.id).product_id(loved.id).rating(5).is_visible(true))
        .create()
        .await?;

    app.get("/?sort=rating")
        .await
        .assert_ok()
        .assert_see("Loved Kettle")
        .assert_see("5.0");

    Ok(())
}

#[laravel::test]
async fn search_suggestions_return_matching_products(app: Application) -> laravel::Result<()> {
    make_product("Rice Cooker Deluxe", 9950, None, 5).await?;
    make_product("Hair Oil", 1450, None, 5).await?;

    app.get("/search?q=Rice")
        .await
        .assert_ok()
        .assert_see("Rice Cooker Deluxe")
        .assert_dont_see("Hair Oil");

    Ok(())
}

#[laravel::test]
async fn visitors_can_subscribe_to_the_newsletter_once(app: Application) -> laravel::Result<()> {
    app.post("/newsletter")
        .form([("email", "Shopper@Example.com")])
        .await
        .assert_redirect();
    app.post("/newsletter")
        .form([("email", "shopper@example.com")])
        .await
        .assert_redirect();

    let subscribers = NewsletterSubscriber::query().get().await?;
    assert_eq!(subscribers.len(), 1);
    assert_eq!(subscribers[0].email, "shopper@example.com");

    Ok(())
}

#[laravel::test]
async fn featured_products_have_their_flag(app: Application) -> laravel::Result<()> {
    let product = Product::factory()
        .state(|p, _| p.is_featured(true).is_active(true))
        .create()
        .await?;

    let found = Product::find_or_fail(product.id).await?;
    assert!(found.is_featured);

    // The homepage receives the product in its featured list.
    app.get("/")
        .await
        .assert_ok()
        .assert_see(&found.name)
        .assert_see("\"featured\":[");

    Ok(())
}

#[laravel::test]
async fn product_page_shows_admin_entered_features(app: Application) -> laravel::Result<()> {
    let product = Product::factory()
        .state(|p, _| p.features(Some("Water resistant\n2 year warranty".to_owned())))
        .create()
        .await?;

    app.get(format!("/products/{}", product.slug))
        .await
        .assert_ok()
        .assert_see("Water resistant")
        .assert_see("2 year warranty");
    Ok(())
}

#[laravel::test]
async fn admin_can_save_product_features(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let category = Category::factory().create().await?;

    app.post("/admin/products")
        .form(json!({
            "name": "Feature Phone X",
            "sku": "LK-FEAT-1",
            "category_id": category.id,
            "description": "Basic phone",
            "features": "Big battery\nDual SIM",
            "price": "19999.00",
            "stock": 5,
            "is_active": true,
            "is_featured": false,
            "is_offer": true
        }))
        .acting_as(&admin)
        .await
        .assert_redirect();

    app.assert_database_has(
        "products",
        json!({ "sku": "LK-FEAT-1", "features": "Big battery\nDual SIM", "is_offer": true }),
    )
    .await;
    Ok(())
}
