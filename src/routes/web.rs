use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{
    account, admin, auth, cart_items, checkout, newsletter, orders, pages, payment_receipts, reviews, shop, uploads,
};

pub fn routes(route: &mut Router) {
    route.get("/", shop::index);
    route.get("/products/{slug}", shop::show);
    route.get("/uploads/{filename}", uploads::show);
    route.get("/search", shop::suggestions);
    route.post("/newsletter", newsletter::store);

    route.get("/cart", cart_items::index);
    route.post("/cart/items", cart_items::store);
    route.post("/cart/items/update", cart_items::update);
    route.post("/cart/items/remove", cart_items::destroy);
    route.post("/cart/coupon", cart_items::apply_coupon);
    route.post("/cart/coupon/remove", cart_items::remove_coupon);

    route.get("/checkout", checkout::show);
    route.post("/checkout", checkout::store);

    route.get("/about", pages::about);
    route.get("/contact", pages::contact);
    route.get("/policies", pages::policies);
    route.get("/track", orders::track);
    route.post("/track", orders::lookup);
    route.get("/orders/{order_number}", orders::show);
    route.get("/orders/{order_number}/invoice", orders::invoice);
    route.post("/orders/{order_number}/reorder", orders::reorder);
    route.post("/orders/{order_number}/receipt", payment_receipts::store);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
        route.get("/register", auth::show_register);
        route.post("/register", auth::register);
    });
    route.post("/logout", auth::logout);

    route.middleware(Authenticate).group(|route| {
        // Customer account
        route.get("/account", account::dashboard::index);
        route.get("/account/orders", account::orders::index);
        route.get("/account/profile", account::profile::show);
        route.patch("/account/profile", account::profile::update);
        route.patch("/account/password", account::profile::update_password);

        route.get("/account/addresses", account::addresses::index);
        route.post("/account/addresses", account::addresses::store);
        route.patch("/account/addresses/{address}", account::addresses::update);
        route.delete("/account/addresses/{address}", account::addresses::destroy);
        route.post("/account/addresses/{address}/default", account::addresses::set_default);

        route.get("/account/wishlist", account::wishlist::index);
        route.post("/wishlist/toggle", account::wishlist::toggle);
        route.delete("/account/wishlist/{item}", account::wishlist::destroy);

        route.get("/account/notifications", account::notifications::index);
        route.post("/account/notifications/read-all", account::notifications::mark_all_read);
        route.post(
            "/account/notifications/{notification}/read",
            account::notifications::mark_read,
        );

        route.post("/reviews", reviews::store);
        route.delete("/reviews/{review}", reviews::destroy);

        // Admin
        route.get("/admin", admin::dashboard::index);
        route.get("/admin/products", admin::products::index);
        route.get("/admin/products/create", admin::products::create);
        route.post("/admin/products", admin::products::store);
        route.get("/admin/products/{product}/edit", admin::products::edit);
        route.patch("/admin/products/{product}", admin::products::update);
        route.delete("/admin/products/{product}", admin::products::destroy);

        route.get("/admin/categories", admin::categories::index);
        route.post("/admin/categories", admin::categories::store);
        route.delete("/admin/categories/{category}", admin::categories::destroy);

        route.get("/admin/orders", admin::orders::index);
        route.get("/admin/orders/{order}", admin::orders::show);
        route.patch("/admin/orders/{order}", admin::orders::update);
        route.get("/admin/orders/{order}/receipt", admin::order_receipts::show);

        route.get("/admin/coupons", admin::coupons::index);
        route.post("/admin/coupons", admin::coupons::store);
        route.patch("/admin/coupons/{coupon}", admin::coupons::update);
        route.delete("/admin/coupons/{coupon}", admin::coupons::destroy);

        route.get("/admin/customers", admin::customers::index);
        route.get("/admin/customers/{customer}", admin::customers::show);
        route.post(
            "/admin/customers/{customer}/toggle-admin",
            admin::customers::toggle_admin,
        );

        route.get("/admin/reviews", admin::reviews::index);
        route.post("/admin/reviews/{review}/toggle", admin::reviews::toggle_visible);
        route.delete("/admin/reviews/{review}", admin::reviews::destroy);
    });

    route.fallback(async || laravel::abort(404));
}
