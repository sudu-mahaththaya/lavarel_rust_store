use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Order, User};

#[model]
pub struct Notification {
    pub id: u64,
    pub user_id: u64,
    pub order_id: Option<u64>,
    pub title: String,
    pub body: String,
    #[default]
    pub is_read: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to]
    pub order: BelongsTo<Option<Order>>,
}

#[factory(Notification)]
pub struct NotificationFactory;

impl NotificationFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Notification> {
        create!(Notification {
            user: User::factory(),
            title: "Order update",
            body: fake.sentence(),
        })
    }
}
