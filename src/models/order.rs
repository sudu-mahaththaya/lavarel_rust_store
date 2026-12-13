use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{OrderItem, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PaymentMethod {
    Cod,
    BankTransfer,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PaymentStatus {
    CodPending,
    AwaitingReceipt,
    ReceiptUploaded,
    Paid,
    ReceiptRejected,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum FulfillmentStatus {
    Pending,
    Confirmed,
    Packed,
    HandedToCourier,
    Delivered,
    Cancelled,
    Returned,
}

#[model]
pub struct Order {
    pub id: u64,
    pub order_number: String,
    #[serde(skip)]
    pub access_token: String,
    pub user_id: Option<u64>,
    pub customer_name: String,
    pub customer_email: Option<String>,
    pub phone: String,
    pub secondary_phone: Option<String>,
    pub address_line: String,
    pub city: String,
    pub district: String,
    pub postal_code: Option<String>,
    pub notes: Option<String>,
    pub subtotal: Decimal,
    #[default]
    pub discount: Decimal,
    pub coupon_code: Option<String>,
    pub delivery_fee: Decimal,
    pub total: Decimal,
    pub payment_method: PaymentMethod,
    pub payment_status: PaymentStatus,
    pub fulfillment_status: FulfillmentStatus,
    pub courier_name: Option<String>,
    pub tracking_number: Option<String>,
    pub receipt_path: Option<String>,
    pub receipt_original_name: Option<String>,
    pub bank_reference: Option<String>,
    pub receipt_uploaded_at: Option<Timestamp>,
    pub admin_note: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<Option<User>>,
    #[has_many]
    pub items: HasMany<OrderItem>,
}

impl Order {
    pub fn is_bank_transfer(&self) -> bool {
        self.payment_method == PaymentMethod::BankTransfer
    }

    pub fn amount_to_pay(&self) -> Decimal {
        self.total.clone()
    }
}

pub struct OrderPolicy;

#[policy]
impl OrderPolicy {
    pub fn view(user: &User, order: &Order) -> Access {
        if user.is_admin || order.user_id == Some(user.id) {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }

    pub fn manage(user: &User) -> bool {
        user.is_admin
    }
}

#[factory(Order)]
pub struct OrderFactory;

impl OrderFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Order> {
        let total = Decimal::from(2500);
        create!(Order {
            order_number: format!("LK{}", fake.unique().number::<i64>(100000..999999)),
            access_token: fake.uuid().to_string(),
            customer_name: fake.name(),
            customer_email: Some(fake.email()),
            phone: "0771234567",
            address_line: fake.street_address(),
            city: "Colombo",
            district: "Colombo",
            subtotal: total.clone(),
            delivery_fee: Decimal::from(300),
            total: total + Decimal::from(300),
            payment_method: PaymentMethod::Cod,
            payment_status: PaymentStatus::CodPending,
            fulfillment_status: FulfillmentStatus::Pending,
        })
    }

    pub fn bank_transfer(self) -> Self {
        self.state(|order, _| {
            order
                .payment_method(PaymentMethod::BankTransfer)
                .payment_status(PaymentStatus::AwaitingReceipt)
        })
    }
}
