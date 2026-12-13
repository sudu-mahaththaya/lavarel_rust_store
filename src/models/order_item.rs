use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::{Order, Product};

#[model]
pub struct OrderItem {
    pub id: u64,
    pub order_id: u64,
    pub product_id: Option<u64>,
    pub product_name: String,
    pub sku: String,
    pub unit_price: Decimal,
    pub quantity: i64,
    pub line_total: Decimal,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub order: BelongsTo<Order>,
    #[belongs_to]
    pub product: BelongsTo<Option<Product>>,
}

#[factory(OrderItem)]
pub struct OrderItemFactory;

impl OrderItemFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<OrderItem> {
        let price = Decimal::from(fake.number::<i64>(100..2000));
        create!(OrderItem {
            order: Order::factory(),
            product_name: fake.words(3),
            sku: format!("LK-{}", fake.alphanumeric(6).to_uppercase()),
            unit_price: price.clone(),
            quantity: 2,
            line_total: price * Decimal::from(2),
        })
    }
}
