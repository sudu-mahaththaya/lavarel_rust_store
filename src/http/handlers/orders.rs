use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::config::store::Store;
use crate::models::{Order, PaymentStatus, Product, User};
use crate::support::{cart, sri_lanka};

#[laravel::query]
pub struct OrderAccess {
    pub token: Option<String>,
}

pub fn can_view(order: &Order, user: Option<&User>, token: Option<&str>) -> bool {
    if user.is_some_and(|u| u.is_admin) {
        return true;
    }
    if let Some(u) = user
        && order.user_id == Some(u.id)
    {
        return true;
    }
    token == Some(order.access_token.as_str())
}

pub async fn find_by_number(order_number: &str) -> laravel::Result<Order> {
    Order::query()
        .with(Order::items)
        .filter(Order::order_number.eq(order_number.to_owned()))
        .first_or_fail()
        .await
}

pub async fn show(
    auth: Auth<User>,
    store: laravel::config::Section<Store>,
    Params(order_number): Params<String>,
    Query(access): Query<OrderAccess>,
) -> laravel::Result<Page> {
    let order = find_by_number(&order_number).await?;
    let user = auth.user().await?;
    if !can_view(&order, user.as_ref(), access.token.as_deref()) {
        return Err(laravel::abort(404));
    }
    let can_upload = order.is_bank_transfer()
        && order.payment_status != PaymentStatus::Paid
        && order.fulfillment_status != crate::models::FulfillmentStatus::Cancelled;
    let token = access.token.clone();

    Ok(inertia::render(
        "Orders/Show",
        props! { order, bank => &*store, can_upload_receipt => can_upload, token },
    ))
}

pub async fn track() -> Page {
    inertia::render("Orders/Track", props! {})
}

#[laravel::input]
#[validate(anyone)]
pub struct TrackOrder {
    #[validate(required, max_length(32))]
    pub order_number: String,
    #[validate(required, regex(r"\A(\+94[\s\-]?)?0?\d{9}\z"))]
    pub phone: String,
}

pub async fn lookup(Valid(form): Valid<TrackOrder>) -> laravel::Result<Redirect> {
    let order = Order::first_where(Order::order_number.eq(form.order_number.trim().to_uppercase())).await;
    let order = match order {
        Ok(Some(order)) => order,
        _ => {
            invalid!(order_number => "We could not find an order with that number.");
        }
    };
    let phone = sri_lanka::normalize_phone(&form.phone);
    if phone != order.phone {
        invalid!(phone => "This phone number does not match the order.");
    }
    Ok(Redirect::to(format!(
        "/orders/{}?token={}",
        order.order_number, order.access_token
    )))
}

async fn authorized_order(auth: &Auth<User>, order_number: &str, token: Option<&str>) -> laravel::Result<Order> {
    let order = find_by_number(order_number).await?;
    let user = auth.user().await?;
    if !can_view(&order, user.as_ref(), token) {
        return Err(laravel::abort(404));
    }
    Ok(order)
}

pub async fn invoice(
    auth: Auth<User>,
    store: laravel::config::Section<Store>,
    Params(order_number): Params<String>,
    Query(access): Query<OrderAccess>,
) -> laravel::Result<Page> {
    let order = authorized_order(&auth, &order_number, access.token.as_deref()).await?;
    Ok(inertia::render("Orders/Invoice", props! { order, bank => &*store }))
}

pub async fn reorder(
    auth: Auth<User>,
    session: Session,
    Params(order_number): Params<String>,
    Query(access): Query<OrderAccess>,
) -> laravel::Result<Redirect> {
    let order = authorized_order(&auth, &order_number, access.token.as_deref()).await?;
    let mut added = 0u32;
    for item in order.items.iter() {
        let Some(product_id) = item.product_id else {
            continue;
        };
        let Ok(Some(product)) = Product::find(product_id).await else {
            continue;
        };
        if !product.is_active || product.stock <= 0 {
            continue;
        }
        let wanted = item.quantity.min(product.stock).max(0) as u32;
        if wanted > 0 {
            cart::add(&session, product_id, wanted);
            added += 1;
        }
    }
    if added == 0 {
        return Ok(Redirect::back().with("status", "Those items are currently out of stock."));
    }
    Ok(Redirect::to("/cart").with("status", "Items added back to your cart."))
}
