use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{FulfillmentStatus, Notification, Order, PaymentStatus, User, WishlistItem};
use crate::support::sri_lanka;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let total_orders = Order::query().filter(Order::user_id.eq(user.id)).count().await?;
    let active_orders = Order::query()
        .filter(
            Order::user_id.eq(user.id)
                & Order::fulfillment_status.ne(FulfillmentStatus::Delivered)
                & Order::fulfillment_status.ne(FulfillmentStatus::Cancelled),
        )
        .count()
        .await?;
    let delivered = Order::query()
        .filter(Order::user_id.eq(user.id) & Order::fulfillment_status.eq(FulfillmentStatus::Delivered))
        .count()
        .await?;
    let cod_to_pay: laravel::numeric::Decimal = Order::query()
        .filter(
            Order::user_id.eq(user.id)
                & Order::payment_status.eq(PaymentStatus::CodPending)
                & Order::fulfillment_status.ne(FulfillmentStatus::Cancelled),
        )
        .sum(Order::total)
        .await?
        .unwrap_or_default();
    let wishlist_count = WishlistItem::query()
        .filter(WishlistItem::user_id.eq(user.id))
        .count()
        .await?;
    let unread = Notification::query()
        .filter(Notification::user_id.eq(user.id) & Notification::is_read.eq(false))
        .count()
        .await?;

    let recent_orders = Order::query()
        .filter(Order::user_id.eq(user.id))
        .order_by(Order::created_at.desc())
        .order_by(Order::id.desc())
        .limit(5)
        .get()
        .await?;
    let notifications = Notification::query()
        .filter(Notification::user_id.eq(user.id))
        .order_by(Notification::created_at.desc())
        .order_by(Notification::id.desc())
        .limit(5)
        .get()
        .await?;

    Ok(inertia::render(
        "Account/Dashboard",
        props! {
            user_name => &user.name,
            user_email => &user.email,
            districts => sri_lanka::districts().len(),
            stats => serde_json::json!({
                "total_orders": total_orders,
                "active_orders": active_orders,
                "delivered": delivered,
                "cod_to_pay": cod_to_pay.to_string(),
                "wishlist_count": wishlist_count,
                "unread_notifications": unread,
            }),
            recent_orders,
            notifications,
        },
    ))
}
