use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Order, PaymentMethod, PaymentStatus, Product, User};

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(crate::models::OrderPolicy::manage, ()).await?;

    let total_orders = Order::query().count().await?;
    let pending_receipts = Order::query()
        .filter(Order::payment_status.eq(PaymentStatus::ReceiptUploaded))
        .count()
        .await?;
    let cod_pending = Order::query()
        .filter(Order::payment_method.eq(PaymentMethod::Cod))
        .count()
        .await?;
    let revenue: Option<laravel::numeric::Decimal> = Order::query()
        .filter(
            Order::payment_status.eq(PaymentStatus::Paid)
                | Order::fulfillment_status.eq(crate::models::FulfillmentStatus::Delivered),
        )
        .sum(Order::total)
        .await?;
    let low_stock = Product::query()
        .filter(Product::is_active.eq(true) & Product::stock.le(5))
        .count()
        .await?;
    let recent_orders = Order::query()
        .order_by(Order::created_at.desc())
        .order_by(Order::id.desc())
        .limit(8)
        .get()
        .await?;

    Ok(inertia::render(
        "Admin/Dashboard",
        props! {
            stats => serde_json::json!({
                "total_orders": total_orders,
                "pending_receipts": pending_receipts,
                "cod_orders": cod_pending,
                "revenue": revenue.map(|v| v.to_string()),
                "low_stock": low_stock,
            }),
            recent_orders,
        },
    ))
}
