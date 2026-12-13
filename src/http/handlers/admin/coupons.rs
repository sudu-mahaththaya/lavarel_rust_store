use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::models::{Coupon, CouponPolicy, DiscountType, User};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(CouponPolicy::manage, ()).await?;
    let coupons = Coupon::query().order_by(Coupon::created_at.desc()).get().await?;
    Ok(inertia::render("Admin/Coupons/Index", props! { coupons }))
}

#[laravel::input]
#[validate(authenticated)]
pub struct CouponForm {
    #[validate(required, max_length(32))]
    pub code: String,
    #[validate(max_length(255))]
    pub description: Option<String>,
    pub discount_type: DiscountType,
    #[validate(required)]
    pub discount_value: Decimal,
    pub min_subtotal: Option<Decimal>,
    pub max_uses: Option<i64>,
    pub expires_at: Option<String>,
    #[serde(default = "default_true")]
    pub is_active: bool,
}

fn default_true() -> bool {
    true
}

fn parse_expiry(input: Option<String>) -> laravel::Result<Option<Timestamp>> {
    let Some(raw) = input.filter(|s| !s.trim().is_empty()) else {
        return Ok(None);
    };
    let trimmed = raw.trim();
    let normalized = match trimmed.len() {
        16 => format!("{trimmed}:00Z"),
        19 => format!("{trimmed}Z"),
        _ => trimmed.to_owned(),
    };
    match normalized.parse::<Timestamp>() {
        Ok(value) => Ok(Some(value)),
        Err(_) => {
            invalid!(expires_at => "Enter a valid expiry date and time.");
        }
    }
}

async fn ensure_unique_code(code: &str, ignore_id: Option<u64>) -> laravel::Result<()> {
    let upper = code.trim().to_uppercase();
    let mut query = Coupon::query().filter(Coupon::code.eq(upper));
    if let Some(id) = ignore_id {
        query = query.filter(Coupon::id.ne(id));
    }
    if query.exists().await? {
        invalid!(code => "This coupon code already exists.");
    }
    Ok(())
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<CouponForm>,
) -> laravel::Result<Redirect> {
    user.authorize(CouponPolicy::manage, ()).await?;
    ensure_unique_code(&form.code, None).await?;
    let expires_at = parse_expiry(form.expires_at)?;
    create!(Coupon {
        code: form.code.trim().to_uppercase(),
        description: form.description,
        discount_type: form.discount_type,
        discount_value: form.discount_value,
        min_subtotal: form.min_subtotal,
        max_uses: form.max_uses,
        expires_at,
        is_active: form.is_active,
    })
    .await?;
    Ok(Redirect::back().with("status", "Coupon created."))
}

pub async fn update(
    coupon: Coupon,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<CouponForm>,
) -> laravel::Result<Redirect> {
    user.authorize(CouponPolicy::manage, ()).await?;
    ensure_unique_code(&form.code, Some(coupon.id)).await?;
    let expires_at = parse_expiry(form.expires_at)?;
    let mut coupon = coupon;
    update!(coupon {
        code: form.code.trim().to_uppercase(),
        description: form.description,
        discount_type: form.discount_type,
        discount_value: form.discount_value,
        min_subtotal: form.min_subtotal,
        max_uses: form.max_uses,
        expires_at,
        is_active: form.is_active,
    })
    .await?;
    Ok(Redirect::back().with("status", "Coupon updated."))
}

pub async fn destroy(coupon: Coupon, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(CouponPolicy::manage, ()).await?;
    coupon.delete().await?;
    Ok(Redirect::back().with("status", "Coupon deleted."))
}
