use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::Product;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct CartItem {
    pub product_id: u64,
    pub quantity: u32,
}

#[derive(Clone, Debug, Serialize)]
pub struct CartLine {
    pub product_id: u64,
    pub name: String,
    pub sku: String,
    pub image_url: Option<String>,
    pub unit_price: String,
    pub compare_at_price: Option<String>,
    pub quantity: u32,
    pub line_total: String,
    pub stock: i64,
}

pub fn items(session: &Session) -> Vec<CartItem> {
    session.get("cart").unwrap_or_default()
}

pub fn put(session: &Session, cart: &[CartItem]) {
    if cart.is_empty() {
        session.forget("cart");
    } else {
        session.put("cart", cart);
    }
}

pub fn count(session: &Session) -> u32 {
    items(session).iter().map(|item| item.quantity).sum()
}

pub fn add(session: &Session, product_id: u64, quantity: u32) {
    let mut cart = items(session);
    if let Some(existing) = cart.iter_mut().find(|item| item.product_id == product_id) {
        existing.quantity = existing.quantity.saturating_add(quantity.max(1));
    } else {
        cart.push(CartItem {
            product_id,
            quantity: quantity.max(1),
        });
    }
    put(session, &cart);
}

pub fn set_quantity(session: &Session, product_id: u64, quantity: u32) {
    let mut cart = items(session);
    if quantity == 0 {
        cart.retain(|item| item.product_id != product_id);
    } else if let Some(existing) = cart.iter_mut().find(|item| item.product_id == product_id) {
        existing.quantity = quantity;
    }
    put(session, &cart);
}

pub fn remove(session: &Session, product_id: u64) {
    let mut cart = items(session);
    cart.retain(|item| item.product_id != product_id);
    put(session, &cart);
}

pub fn clear(session: &Session) {
    session.forget("cart");
}

pub async fn lines(session: &Session) -> laravel::Result<Vec<CartLine>> {
    let cart = items(session);
    if cart.is_empty() {
        return Ok(Vec::new());
    }
    let ids: Vec<u64> = cart.iter().map(|item| item.product_id).collect();
    let products = Product::query().filter(Product::id.is_in(&ids)).get().await?;
    Ok(cart
        .iter()
        .filter_map(|item| {
            let product = products.iter().find(|p| p.id == item.product_id)?;
            let unit = product.price.clone();
            let line_total = &unit * Decimal::from(item.quantity as i64);
            Some(CartLine {
                product_id: product.id,
                name: product.name.clone(),
                sku: product.sku.clone(),
                image_url: product.image_url.clone(),
                unit_price: unit.to_string(),
                compare_at_price: product.compare_at_price.as_ref().map(|v| v.to_string()),
                quantity: item.quantity,
                line_total: line_total.to_string(),
                stock: product.stock,
            })
        })
        .collect())
}

pub fn subtotal(lines: &[CartLine]) -> Decimal {
    lines
        .iter()
        .map(|line| {
            line.unit_price.parse::<Decimal>().unwrap_or_else(|_| Decimal::from(0))
                * Decimal::from(line.quantity as i64)
        })
        .fold(Decimal::from(0), |acc, value| acc + value)
}
