use laravel::auth::policy;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::User;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum DiscountType {
    Percent,
    FixedAmount,
}

#[model]
pub struct Coupon {
    pub id: u64,
    pub code: String,
    pub description: Option<String>,
    pub discount_type: DiscountType,
    pub discount_value: Decimal,
    pub min_subtotal: Option<Decimal>,
    pub max_uses: Option<i64>,
    #[default]
    pub times_used: i64,
    pub expires_at: Option<Timestamp>,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Coupon {
    pub fn is_usable(&self, subtotal: &Decimal) -> bool {
        if !self.is_active {
            return false;
        }
        if self
            .expires_at
            .is_some_and(|expires| laravel::now().timestamp() > expires)
        {
            return false;
        }
        if self.max_uses.is_some_and(|max| self.times_used >= max) {
            return false;
        }
        if let Some(min) = &self.min_subtotal
            && subtotal < min
        {
            return false;
        }
        true
    }

    pub fn discount_for(&self, subtotal: &Decimal) -> Decimal {
        match self.discount_type {
            DiscountType::Percent => {
                let raw = subtotal * &self.discount_value / Decimal::from(100);
                let rounded = raw.round(2);
                if rounded > *subtotal { subtotal.clone() } else { rounded }
            }
            DiscountType::FixedAmount => {
                if self.discount_value > *subtotal {
                    subtotal.clone()
                } else {
                    self.discount_value.clone()
                }
            }
        }
    }
}

pub struct CouponPolicy;

#[policy]
impl CouponPolicy {
    pub fn manage(user: &User) -> bool {
        user.is_admin
    }
}

#[factory(Coupon)]
pub struct CouponFactory;

impl CouponFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Coupon> {
        create!(Coupon {
            code: fake.unique().alphanumeric(8).to_uppercase(),
            discount_type: DiscountType::Percent,
            discount_value: Decimal::from(10),
        })
    }
}
