use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{CouponPolicy, Order, User};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(CouponPolicy::manage, ()).await?;
    let customers = User::query()
        .with_count(User::orders)
        .order_by(User::created_at.desc())
        .paginate(20)
        .await?;
    Ok(inertia::render("Admin/Customers/Index", props! { customers }))
}

pub async fn show(customer: User, Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(CouponPolicy::manage, ()).await?;
    let orders = Order::query()
        .filter(Order::user_id.eq(customer.id))
        .order_by(Order::created_at.desc())
        .order_by(Order::id.desc())
        .limit(20)
        .get()
        .await?;
    let orders_count = orders.len();
    Ok(inertia::render(
        "Admin/Customers/Show",
        props! { customer, orders, orders_count },
    ))
}

pub async fn toggle_admin(customer: User, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(CouponPolicy::manage, ()).await?;
    if customer.id == user.id {
        invalid!(user => "You cannot remove your own admin access.");
    }
    let mut customer = customer;
    let make_admin = !customer.is_admin;
    update!(customer { is_admin: make_admin }).await?;
    Ok(Redirect::back().with(
        "status",
        if make_admin {
            "User is now an admin."
        } else {
            "Admin access removed."
        },
    ))
}
