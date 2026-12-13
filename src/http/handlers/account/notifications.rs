use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;

use crate::models::{Notification, User};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let notifications = Notification::query()
        .filter(Notification::user_id.eq(user.id))
        .order_by(Notification::created_at.desc())
        .order_by(Notification::id.desc())
        .paginate(20)
        .await?;
    Ok(inertia::render("Account/Notifications", props! { notifications }))
}

pub async fn mark_read(
    notification: Notification,
    Authenticated(user): Authenticated<User>,
) -> laravel::Result<Redirect> {
    if notification.user_id != user.id {
        return Err(laravel::abort(404));
    }
    let mut notification = notification;
    update!(notification { is_read: true }).await?;
    Ok(Redirect::back())
}

pub async fn mark_all_read(Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    let mut notifications = Notification::query()
        .filter(Notification::user_id.eq(user.id) & Notification::is_read.eq(false))
        .get()
        .await?;
    for notification in notifications.iter_mut() {
        update!(notification { is_read: true }).await?;
    }
    Ok(Redirect::back().with("status", "All notifications marked as read."))
}
