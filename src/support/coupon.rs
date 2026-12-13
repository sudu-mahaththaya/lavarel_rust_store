use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde::Serialize;

use crate::models::Coupon;

#[derive(Clone, Debug, Serialize)]
pub struct AppliedCoupon {
    pub code: String,
    pub discount: String,
}

pub fn stored_code(session: &Session) -> Option<String> {
    session.get("coupon_code")
}

pub fn store_code(session: &Session, code: &str) {
    session.put("coupon_code", code);
}

pub fn clear(session: &Session) {
    session.forget("coupon_code");
}

pub async fn find_by_code(code: &str) -> laravel::Result<Option<Coupon>> {
    Coupon::first_where(Coupon::code.eq(code.trim().to_uppercase())).await
}

pub async fn applied(session: &Session, subtotal: &Decimal) -> Option<(Coupon, Decimal)> {
    let code = stored_code(session)?;
    let coupon = find_by_code(&code).await.ok().flatten()?;
    if coupon.is_usable(subtotal) {
        let discount = coupon.discount_for(subtotal);
        Some((coupon, discount))
    } else {
        None
    }
}

pub async fn applied_prop(session: &Session, subtotal: &Decimal) -> Option<AppliedCoupon> {
    applied(session, subtotal)
        .await
        .map(|(coupon, discount)| AppliedCoupon {
            code: coupon.code,
            discount: discount.to_string(),
        })
}
