use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use crate::config::store::Store;
use crate::models::{Notification, User, WishlistItem};
use crate::support::cart;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let auth = user.as_ref().map(|u| {
            serde_json::json!({
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "is_admin": u.is_admin,
            })
        });
        let cart_count = request.session().map(cart::count).unwrap_or(0);
        let (wishlist_count, notifications_count) = match &user {
            Some(u) => {
                let wishlist = WishlistItem::query()
                    .filter(WishlistItem::user_id.eq(u.id))
                    .count()
                    .await
                    .unwrap_or(0);
                let unread = Notification::query()
                    .filter(Notification::user_id.eq(u.id) & Notification::is_read.eq(false))
                    .count()
                    .await
                    .unwrap_or(0);
                (wishlist, unread)
            }
            None => (0, 0),
        };

        let shop = laravel::config().section::<Store>().clone();
        Ok(props! {
            shop,
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            auth => auth,
            cart_count,
            wishlist_count,
            notifications_count,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
