use laravel::auth::policy;
use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Product, User};

#[model]
pub struct Category {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub description: Option<String>,
    #[default]
    pub sort_order: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub products: HasMany<Product>,
}

pub struct CategoryPolicy;

#[policy]
impl CategoryPolicy {
    pub fn create(user: &User) -> bool {
        user.is_admin
    }

    pub fn update(user: &User) -> bool {
        user.is_admin
    }

    pub fn delete(user: &User) -> bool {
        user.is_admin
    }
}

#[factory(Category)]
pub struct CategoryFactory;

impl CategoryFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Category> {
        create!(Category {
            name: fake.words(2),
            slug: fake.unique().slug(),
            description: Some(fake.sentence()),
        })
    }
}
