use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::{Category, User};

#[model]
pub struct Product {
    pub id: u64,
    pub category_id: Option<u64>,
    pub name: String,
    pub slug: String,
    pub sku: String,
    pub description: Option<String>,
    pub price: Decimal,
    pub compare_at_price: Option<Decimal>,
    #[default]
    pub stock: i64,
    pub image_url: Option<String>,
    #[default]
    pub is_active: bool,
    #[default]
    pub is_featured: bool,
    #[default]
    pub is_offer: bool,
    pub features: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub category: BelongsTo<Option<Category>>,
}

impl Product {
    pub fn is_in_stock(&self) -> bool {
        self.stock > 0
    }
}

pub struct ProductPolicy;

#[policy]
impl ProductPolicy {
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

#[factory(Product)]
pub struct ProductFactory;

impl ProductFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Product> {
        create!(Product {
            name: fake.words(3),
            slug: fake.unique().slug(),
            sku: format!("LK-{}", fake.unique().alphanumeric(8).to_uppercase()),
            description: Some(fake.paragraphs(2)),
            price: fake.decimal(50..5000, 2),
            stock: fake.number::<i64>(1..50),
        })
    }

    pub fn inactive(self) -> Self {
        self.state(|product, _| product.is_active(false))
    }

    pub fn out_of_stock(self) -> Self {
        self.state(|product, _| product.stock(0))
    }
}
