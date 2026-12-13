use laravel::db::seeder;
use laravel::model::create;
use laravel::numeric::Decimal;

use crate::models::{Category, Coupon, DiscountType, Product, User};
use crate::support::sri_lanka;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    create!(User {
        name: "Store Admin",
        email: "admin@kdxstore.lk",
        password: "password",
        is_admin: true,
        phone: Some("0771234567".to_owned()),
    })
    .await?;

    create!(User {
        name: "Test User",
        email: "test@example.com",
        password: "password",
    })
    .await?;

    let categories = [
        ("Electronics", "Phones, audio and accessories"),
        ("Fashion", "Clothing and footwear for Sri Lanka weather"),
        ("Home & Living", "Essentials for every home"),
        ("Beauty & Care", "Everyday care products"),
    ];

    let mut category_ids = Vec::new();
    for (index, (name, description)) in categories.iter().enumerate() {
        let category = create!(Category {
            name: *name,
            slug: sri_lanka::slugify(name),
            description: Some((*description).to_owned()),
            sort_order: index as i64,
        })
        .await?;
        category_ids.push(category.id);
    }

    let products: Vec<(&str, usize, i64, Option<i64>, &str)> = vec![
        (
            "Wireless Earbuds Pro",
            0,
            4950,
            Some(6500),
            "Bluetooth 5.3 earbuds with charging case, islandwide delivery.",
        ),
        (
            "Smart Watch Series 5",
            0,
            8950,
            Some(11500),
            "Fitness tracking, calls and notifications.",
        ),
        (
            "Cotton T-Shirt - Pack of 3",
            1,
            2450,
            Some(3200),
            "Breathable cotton tees for hot Sri Lankan weather.",
        ),
        (
            "Sandal Comfort Slippers",
            1,
            1850,
            None,
            "Comfortable daily wear slippers.",
        ),
        (
            "Non-Stick Rice Cooker 1.8L",
            2,
            9950,
            Some(12500),
            "Family size electric rice cooker.",
        ),
        (
            "LED Rechargeable Lantern",
            2,
            3250,
            Some(4200),
            "Rechargeable lamp - a must-have during power cuts.",
        ),
        (
            "Vitamin C Face Serum",
            3,
            2250,
            Some(2900),
            "Brightening daily face serum.",
        ),
        ("Herbal Hair Oil 200ml", 3, 1450, None, "Traditional herbal hair oil."),
    ];

    for (index, (name, cat, price, compare, description)) in products.iter().enumerate() {
        let sku = format!("LK-{:04}", index + 1);
        create!(Product {
            category_id: Some(category_ids[*cat]),
            name: *name,
            slug: sri_lanka::slugify(&format!("{name} {sku}")),
            sku,
            description: Some((*description).to_owned()),
            price: Decimal::from(*price),
            compare_at_price: compare.map(Decimal::from),
            stock: 25,
            image_url: Some(format!("https://picsum.photos/seed/kdx{index}/800/800")),
            is_active: true,
            is_featured: index < 2,
            is_offer: matches!(index, 1 | 4),
            features: if index == 0 {
                Some("Bluetooth 5.3 with 30-hour playtime\nIPX5 sweat resistant\n1-year warranty".to_owned())
            } else {
                None
            },
        })
        .await?;
    }

    create!(Coupon {
        code: "WELCOME10".to_owned(),
        description: Some("10% off your order".to_owned()),
        discount_type: DiscountType::Percent,
        discount_value: Decimal::from(10),
        min_subtotal: None,
        max_uses: None,
        times_used: 0,
        expires_at: None,
        is_active: true,
    })
    .await?;
    create!(Coupon {
        code: "LK500".to_owned(),
        description: Some("Rs 500 off orders over Rs 5,000".to_owned()),
        discount_type: DiscountType::FixedAmount,
        discount_value: Decimal::from(500),
        min_subtotal: Some(Decimal::from(5000)),
        max_uses: None,
        times_used: 0,
        expires_at: None,
        is_active: true,
    })
    .await?;

    Ok(())
}
