use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Product, User};

#[model]
pub struct Review {
    pub id: u64,
    pub product_id: u64,
    pub user_id: u64,
    pub rating: i64,
    pub title: Option<String>,
    pub body: String,
    #[default]
    pub is_visible: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub product: BelongsTo<Product>,
    #[belongs_to]
    pub user: BelongsTo<User>,
}

pub struct ReviewPolicy;

#[policy]
impl ReviewPolicy {
    pub fn delete(user: &User, review: &Review) -> bool {
        user.is_admin || user.id == review.user_id
    }

    pub fn manage(user: &User) -> bool {
        user.is_admin
    }
}

#[factory(Review)]
pub struct ReviewFactory;

impl ReviewFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Review> {
        create!(Review {
            user: User::factory(),
            product: Product::factory(),
            rating: 5,
            title: Some("Great product".to_owned()),
            body: fake.paragraph(),
        })
    }
}
