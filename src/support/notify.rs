use laravel::model::create;

use crate::models::{Notification, Order};

pub async fn notify_order(order: &Order, title: &str, body: String) -> laravel::Result<Option<Notification>> {
    let Some(user_id) = order.user_id else {
        return Ok(None);
    };
    let notification = create!(Notification {
        user_id,
        order_id: Some(order.id),
        title: title.to_owned(),
        body,
    })
    .await?;
    Ok(Some(notification))
}
