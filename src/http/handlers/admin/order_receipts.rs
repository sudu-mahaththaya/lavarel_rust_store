use laravel::prelude::*;
use laravel::storage::{self, FileResponse};

use crate::models::{Order, OrderPolicy, User};

pub async fn show(order: Order, Authenticated(user): Authenticated<User>) -> laravel::Result<FileResponse> {
    user.authorize(OrderPolicy::manage, ()).await?;
    let Some(path) = order.receipt_path.clone() else {
        return Err(laravel::abort(404));
    };
    storage::response(&path)
}
