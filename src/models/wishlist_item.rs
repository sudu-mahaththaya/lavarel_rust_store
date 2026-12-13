use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Product, User};

#[model]
pub struct WishlistItem {
    pub id: u64,
    pub user_id: u64,
    pub product_id: u64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to]
    pub product: BelongsTo<Product>,
}

#[factory(WishlistItem)]
pub struct WishlistItemFactory;

impl WishlistItemFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<WishlistItem> {
        create!(WishlistItem {
            user: User::factory(),
            product: Product::factory(),
        })
    }
}
