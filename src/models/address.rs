use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Address {
    pub id: u64,
    pub user_id: u64,
    pub label: String,
    pub full_name: String,
    pub phone: String,
    pub address_line: String,
    pub city: String,
    pub district: String,
    pub postal_code: Option<String>,
    #[default]
    pub is_default: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

#[factory(Address)]
pub struct AddressFactory;

impl AddressFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Address> {
        create!(Address {
            user: User::factory(),
            label: "Home",
            full_name: fake.name(),
            phone: "0771234567",
            address_line: fake.street_address(),
            city: "Colombo",
            district: "Colombo",
        })
    }
}
