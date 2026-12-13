use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::models::{Product, User, WishlistItem};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let mut items = WishlistItem::query()
        .with(WishlistItem::product)
        .filter(WishlistItem::user_id.eq(user.id))
        .order_by(WishlistItem::created_at.desc())
        .get()
        .await?;
    let _ = &mut items;
    Ok(inertia::render("Account/Wishlist", props! { items }))
}

#[laravel::input]
#[validate(authenticated)]
pub struct ToggleWishlist {
    #[validate(required, exists(Product::id))]
    pub product_id: u64,
}

pub async fn toggle(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<ToggleWishlist>,
) -> laravel::Result<Redirect> {
    let existing =
        WishlistItem::first_where(WishlistItem::user_id.eq(user.id) & WishlistItem::product_id.eq(form.product_id))
            .await?;
    match existing {
        Some(item) => {
            item.delete().await?;
            Ok(Redirect::back().with("status", "Removed from wishlist."))
        }
        None => {
            create!(WishlistItem {
                user_id: user.id,
                product_id: form.product_id,
            })
            .await?;
            Ok(Redirect::back().with("status", "Added to wishlist."))
        }
    }
}

pub async fn destroy(item: WishlistItem, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    if item.user_id != user.id {
        return Err(laravel::abort(404));
    }
    item.delete().await?;
    Ok(Redirect::back().with("status", "Removed from wishlist."))
}
