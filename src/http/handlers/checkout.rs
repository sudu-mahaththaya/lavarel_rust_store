use laravel::auth::Auth;
use laravel::db;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::config::store::Store;
use crate::models::{Address, Coupon, Order, OrderItem, PaymentMethod, PaymentStatus, Product, User};
use crate::support::{cart, coupon, sri_lanka};

pub async fn show(auth: Auth<User>, session: Session, store: laravel::config::Section<Store>) -> laravel::Result<Page> {
    let lines = cart::lines(&session).await?;
    if lines.is_empty() {
        return Ok(inertia::render("Cart/Index", props! { lines, subtotal => "0" }));
    }
    let subtotal = cart::subtotal(&lines);
    let user = auth.user().await?;
    let districts = sri_lanka::districts();
    let addresses: Vec<Address> = match &user {
        Some(u) => {
            Address::query()
                .filter(Address::user_id.eq(u.id))
                .order_by(Address::is_default.desc())
                .order_by(Address::id.asc())
                .get()
                .await?
        }
        None => Vec::new(),
    };
    let applied = coupon::applied_prop(&session, &subtotal).await;

    Ok(inertia::render(
        "Checkout/Index",
        props! {
            lines,
            subtotal => subtotal.to_string(),
            districts,
            bank => &*store,
            free_delivery_threshold => store.free_delivery_threshold.to_string(),
            addresses,
            coupon => applied,
            customer_name => user.as_ref().map(|u| u.name.clone()),
            customer_email => user.as_ref().map(|u| u.email.clone()),
            phone => user.as_ref().and_then(|u| u.phone.clone()),
        },
    ))
}

#[laravel::input]
#[validate(anyone)]
pub struct PlaceOrder {
    #[validate(required, max_length(255))]
    pub customer_name: String,
    #[validate(email)]
    pub customer_email: Option<String>,
    #[validate(required, regex(r"\A(\+94[\s\-]?)?0?\d{9}\z"))]
    pub phone: String,
    #[validate(regex(r"\A(\+94[\s\-]?)?0?\d{9}\z"))]
    pub secondary_phone: Option<String>,
    #[validate(required, max_length(500))]
    pub address_line: String,
    #[validate(required, max_length(255))]
    pub city: String,
    #[validate(required, max_length(255))]
    pub district: String,
    #[validate(max_length(20))]
    pub postal_code: Option<String>,
    pub notes: Option<String>,
    pub payment_method: PaymentMethod,
    #[validate(max_length(255))]
    pub bank_reference: Option<String>,
    #[validate(mimes("jpg", "jpeg", "png", "pdf", "webp"), max_kilobytes(5120))]
    pub receipt: Option<UploadedFile>,
}

pub async fn store(
    auth: Auth<User>,
    session: Session,
    store: laravel::config::Section<Store>,
    Valid(form): Valid<PlaceOrder>,
) -> laravel::Result<Redirect> {
    if !sri_lanka::is_valid_district(&form.district) {
        invalid!(district => "Please choose a delivery district in Sri Lanka.");
    }
    let phone = sri_lanka::normalize_phone(&form.phone);
    if !sri_lanka::is_valid_sri_lankan_phone(&phone) {
        invalid!(phone => "Enter a valid Sri Lankan mobile number, e.g. 0771234567.");
    }

    let lines = cart::lines(&session).await?;
    if lines.is_empty() {
        invalid!(customer_name => "Your cart is empty.");
    }
    for line in &lines {
        if line.quantity as i64 > line.stock {
            invalid!(customer_name => format!("\"{}\" only has {} in stock.", line.name, line.stock));
        }
    }

    let subtotal = cart::subtotal(&lines);
    let (applied_coupon, discount) = match coupon::applied(&session, &subtotal).await {
        Some((coupon, discount)) => (Some(coupon), discount),
        None => (None, Decimal::from(0)),
    };
    let discounted_subtotal = &subtotal - &discount;
    let delivery_fee = sri_lanka::delivery_fee(&form.district, &discounted_subtotal, store.free_delivery_threshold);
    let total = &discounted_subtotal + &delivery_fee;
    let user = auth.user().await?;

    let is_bank = form.payment_method == PaymentMethod::BankTransfer;
    let (receipt_path, receipt_name) = if is_bank {
        match form.receipt {
            Some(file) => {
                let name = file.client_name().to_owned();
                let path = file.store("receipts").await?;
                (Some(path), Some(name))
            }
            None => (None, None),
        }
    } else {
        (None, None)
    };

    let order_number = format!(
        "LK{}",
        laravel::str::uuid7()
            .to_string()
            .replace('-', "")
            .chars()
            .take(10)
            .collect::<String>()
            .to_uppercase()
    );
    let access_token = laravel::str::uuid7().to_string();
    let payment_status = if is_bank {
        if receipt_path.is_some() {
            PaymentStatus::ReceiptUploaded
        } else {
            PaymentStatus::AwaitingReceipt
        }
    } else {
        PaymentStatus::CodPending
    };
    let secondary_phone = form
        .secondary_phone
        .as_deref()
        .map(sri_lanka::normalize_phone)
        .filter(|p| !p.is_empty());

    let district = form.district.clone();
    let order = db::transaction(async |_tx| {
        let order = create!(Order {
            order_number: order_number.clone(),
            access_token: access_token.clone(),
            user_id: user.as_ref().map(|u| u.id),
            customer_name: &form.customer_name,
            customer_email: form.customer_email.as_deref(),
            phone: &phone,
            secondary_phone,
            address_line: &form.address_line,
            city: &form.city,
            district: &district,
            postal_code: form.postal_code.as_deref(),
            notes: form.notes.as_deref(),
            subtotal: subtotal.clone(),
            discount: discount.clone(),
            coupon_code: applied_coupon.as_ref().map(|c| c.code.clone()),
            delivery_fee: delivery_fee.clone(),
            total: total.clone(),
            payment_method: form.payment_method,
            payment_status,
            fulfillment_status: crate::models::FulfillmentStatus::Pending,
            receipt_path,
            receipt_original_name: receipt_name,
            bank_reference: form.bank_reference.as_deref(),
            receipt_uploaded_at: (payment_status == PaymentStatus::ReceiptUploaded).then(laravel::now),
        })
        .await?;

        if let Some(coupon) = &applied_coupon {
            let mut stored = Coupon::find_or_fail(coupon.id).await?;
            stored.increment(Coupon::times_used, 1).await?;
        }

        for line in &lines {
            let mut product = Product::find_or_fail(line.product_id).await?;
            product.decrement(Product::stock, line.quantity as i64).await?;
            let unit_price: Decimal = line.unit_price.parse().unwrap_or_else(|_| Decimal::from(0));
            let _ = create!(OrderItem {
                order_id: order.id,
                product_id: Some(product.id),
                product_name: &line.name,
                sku: &line.sku,
                unit_price: unit_price.clone(),
                quantity: line.quantity as i64,
                line_total: &unit_price * Decimal::from(line.quantity as i64),
            })
            .await?;
        }
        Ok::<Order, laravel::Error>(order)
    })
    .await?;

    cart::clear(&session);
    coupon::clear(&session);
    let _ = crate::support::notify::notify_order(
        &order,
        "Order placed",
        format!(
            "Order {} received. We will call {} to confirm. {}",
            order.order_number,
            order.phone,
            if order.is_bank_transfer() {
                "Please upload your bank receipt to confirm faster."
            } else {
                "Please keep the total ready to pay the courier."
            }
        ),
    )
    .await;

    Ok(
        Redirect::to(format!("/orders/{}?token={}", order.order_number, order.access_token))
            .with("status", "Order placed successfully."),
    )
}
