use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;

use crate::models::{FulfillmentStatus, Order, OrderItem, OrderPolicy, PaymentStatus, Product, User};

#[laravel::query]
pub struct OrderFilters {
    pub search: Option<String>,
    pub payment_status: Option<PaymentStatus>,
    pub fulfillment_status: Option<FulfillmentStatus>,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<OrderFilters>,
) -> laravel::Result<Page> {
    user.authorize(OrderPolicy::manage, ()).await?;

    let mut query = Order::query()
        .order_by(Order::created_at.desc())
        .order_by(Order::id.desc());

    if let Some(payment_status) = filters.payment_status {
        query = query.filter(Order::payment_status.eq(payment_status));
    }
    if let Some(fulfillment_status) = filters.fulfillment_status {
        query = query.filter(Order::fulfillment_status.eq(fulfillment_status));
    }
    if let Some(search) = filters.search.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(
            Order::order_number.contains(search)
                | Order::phone.contains(search)
                | Order::customer_name.contains(search),
        );
    }

    let orders = query.paginate(20).await?;
    Ok(inertia::render(
        "Admin/Orders/Index",
        props! { orders, search => filters.search, payment_status => filters.payment_status, fulfillment_status => filters.fulfillment_status },
    ))
}

pub async fn show(order: Order, Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(OrderPolicy::manage, ()).await?;
    let order = Order::query()
        .with(Order::items)
        .filter(Order::id.eq(order.id))
        .first_or_fail()
        .await?;
    Ok(inertia::render("Admin/Orders/Show", props! { order }))
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateOrder {
    pub payment_status: PaymentStatus,
    pub fulfillment_status: FulfillmentStatus,
    #[validate(max_length(255))]
    pub courier_name: Option<String>,
    #[validate(max_length(255))]
    pub tracking_number: Option<String>,
    pub admin_note: Option<String>,
}

pub async fn update(
    mut order: Order,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<UpdateOrder>,
) -> laravel::Result<Redirect> {
    user.authorize(OrderPolicy::manage, ()).await?;

    let was_cancelled = order.fulfillment_status == FulfillmentStatus::Cancelled;
    let now_cancelled = form.fulfillment_status == FulfillmentStatus::Cancelled;
    let previous_payment = order.payment_status;
    let previous_fulfillment = order.fulfillment_status;

    update!(order {
        payment_status: form.payment_status,
        fulfillment_status: form.fulfillment_status,
        courier_name: form.courier_name,
        tracking_number: form.tracking_number,
        admin_note: form.admin_note,
    })
    .await?;

    if now_cancelled && !was_cancelled {
        let items = OrderItem::query()
            .filter(OrderItem::order_id.eq(order.id))
            .get()
            .await?;
        for item in &items {
            if let Some(product_id) = item.product_id
                && let Ok(mut product) = Product::find(product_id).await
                && let Some(product) = product.as_mut()
            {
                let _ = product.increment(Product::stock, item.quantity).await;
            }
        }
    }

    if form.payment_status != previous_payment || form.fulfillment_status != previous_fulfillment {
        let tracking = order
            .tracking_number
            .clone()
            .map(|n| format!(" Tracking: {n}."))
            .unwrap_or_default();
        let _ = crate::support::notify::notify_order(
            &order,
            "Order status updated",
            format!(
                "Order {} is now {} (payment: {}).{}",
                order.order_number,
                fulfillment_label(form.fulfillment_status),
                payment_label(form.payment_status),
                tracking
            ),
        )
        .await;
    }

    Ok(Redirect::back().with("status", "Order updated."))
}

fn fulfillment_label(status: FulfillmentStatus) -> &'static str {
    match status {
        FulfillmentStatus::Pending => "received",
        FulfillmentStatus::Confirmed => "confirmed",
        FulfillmentStatus::Packed => "packed",
        FulfillmentStatus::HandedToCourier => "handed to the courier",
        FulfillmentStatus::Delivered => "delivered",
        FulfillmentStatus::Cancelled => "cancelled",
        FulfillmentStatus::Returned => "returned",
    }
}

fn payment_label(status: PaymentStatus) -> &'static str {
    match status {
        PaymentStatus::CodPending => "collect cash on delivery",
        PaymentStatus::AwaitingReceipt => "awaiting bank receipt",
        PaymentStatus::ReceiptUploaded => "receipt received, verifying",
        PaymentStatus::Paid => "paid",
        PaymentStatus::ReceiptRejected => "receipt rejected",
    }
}
