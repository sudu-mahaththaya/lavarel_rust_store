use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{FulfillmentStatus, Order, User};

#[laravel::query]
pub struct MyOrderFilters {
    pub search: Option<String>,
    pub fulfillment_status: Option<FulfillmentStatus>,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<MyOrderFilters>,
) -> laravel::Result<Page> {
    let mut query = Order::query()
        .filter(Order::user_id.eq(user.id))
        .order_by(Order::created_at.desc())
        .order_by(Order::id.desc());

    if let Some(status) = filters.fulfillment_status {
        query = query.filter(Order::fulfillment_status.eq(status));
    }
    if let Some(search) = filters.search.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(Order::order_number.contains(search));
    }

    let orders = query.paginate(10).await?;
    Ok(inertia::render(
        "Account/OrdersIndex",
        props! {
            orders,
            search => filters.search,
            fulfillment_status => filters.fulfillment_status,
        },
    ))
}
