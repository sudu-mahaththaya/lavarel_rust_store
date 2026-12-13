use laravel::testing::prelude::*;

#[laravel::test]
async fn company_pages_show_real_store_details(app: Application) -> laravel::Result<()> {
    app.get("/about")
        .await
        .assert_ok()
        .assert_see("Colombo")
        .assert_see("support@kdxstore.lk");

    app.get("/contact")
        .await
        .assert_ok()
        .assert_see("Commercial Bank")
        .assert_see("8001 2345 6789");

    app.get("/policies").await.assert_ok().assert_see("KDX Store (Pvt) Ltd");

    Ok(())
}

#[laravel::test]
async fn homepage_presents_the_store_brand(app: Application) -> laravel::Result<()> {
    app.get("/")
        .await
        .assert_ok()
        .assert_see("KDX Store")
        .assert_see("123 Galle Road");

    Ok(())
}
