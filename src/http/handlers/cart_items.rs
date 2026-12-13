use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::Product;
use crate::support::{cart, coupon};

pub async fn index(session: Session) -> laravel::Result<Page> {
    let lines = cart::lines(&session).await?;
    let subtotal = cart::subtotal(&lines);
    let applied = coupon::applied_prop(&session, &subtotal).await;

    Ok(inertia::render(
        "Cart/Index",
        props! { lines, subtotal => subtotal.to_string(), coupon => applied },
    ))
}

#[laravel::input]
#[validate(anyone)]
pub struct ApplyCoupon {
    #[validate(required, max_length(32))]
    pub code: String,
}

pub async fn apply_coupon(session: Session, Valid(form): Valid<ApplyCoupon>) -> laravel::Result<Redirect> {
    let lines = cart::lines(&session).await?;
    let subtotal = cart::subtotal(&lines);
    match coupon::find_by_code(&form.code).await? {
        Some(found) if found.is_usable(&subtotal) => {
            coupon::store_code(&session, &found.code);
            Ok(Redirect::back().with("status", format!("Coupon {} applied.", found.code)))
        }
        _ => {
            invalid!(code => "This coupon is invalid, expired, or your cart does not meet its minimum.");
        }
    }
}

pub async fn remove_coupon(session: Session) -> laravel::Result<Redirect> {
    coupon::clear(&session);
    Ok(Redirect::back().with("status", "Coupon removed."))
}

#[laravel::input]
#[validate(anyone)]
pub struct AddToCart {
    #[validate(required, exists(Product::id))]
    pub product_id: u64,
    #[validate(min_value(1), max_value(99))]
    pub quantity: u32,
}

pub async fn store(session: Session, Valid(form): Valid<AddToCart>) -> laravel::Result<Redirect> {
    let product = Product::find_or_fail(form.product_id).await?;
    if !product.is_active || product.stock <= 0 {
        invalid!(product_id => "This product is not available right now.");
    }
    if form.quantity as i64 > product.stock {
        invalid!(quantity => format!("Only {} available.", product.stock));
    }
    cart::add(&session, form.product_id, form.quantity);
    Ok(Redirect::to("/cart").with("status", "Added to cart."))
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateCartItem {
    #[validate(required, exists(Product::id))]
    pub product_id: u64,
    #[validate(min_value(0), max_value(99))]
    pub quantity: u32,
}

pub async fn update(session: Session, Valid(form): Valid<UpdateCartItem>) -> laravel::Result<Redirect> {
    if form.quantity > 0 {
        let product = Product::find_or_fail(form.product_id).await?;
        if form.quantity as i64 > product.stock {
            invalid!(quantity => format!("Only {} available.", product.stock));
        }
    }
    cart::set_quantity(&session, form.product_id, form.quantity);
    Ok(Redirect::back())
}

#[laravel::input]
#[validate(anyone)]
pub struct RemoveCartItem {
    #[validate(required)]
    pub product_id: u64,
}

pub async fn destroy(session: Session, Valid(form): Valid<RemoveCartItem>) -> laravel::Result<Redirect> {
    cart::remove(&session, form.product_id);
    Ok(Redirect::back())
}
