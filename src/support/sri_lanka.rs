use laravel::numeric::Decimal;
use serde::Serialize;

#[derive(Clone, Debug, Serialize)]
pub struct DistrictFee {
    pub district: String,
    pub fee: String,
}

pub fn districts() -> Vec<DistrictFee> {
    DISTRICTS
        .iter()
        .map(|name| DistrictFee {
            district: (*name).to_owned(),
            fee: fee_for(name).to_string(),
        })
        .collect()
}

pub fn is_valid_district(district: &str) -> bool {
    DISTRICTS.contains(&district)
}

pub fn fee_for(district: &str) -> Decimal {
    let amount: i64 = match district {
        "Colombo" => 300,
        "Gampaha" | "Kalutara" => 350,
        "Jaffna" | "Kilinochchi" | "Mannar" | "Mullaitivu" | "Vavuniya" | "Monaragala" => 550,
        "Ampara" | "Batticaloa" | "Trincomalee" | "Hambantota" | "Badulla" | "Nuwara Eliya" => 500,
        _ => 450,
    };
    Decimal::from(amount)
}

pub fn delivery_fee(district: &str, subtotal: &Decimal, free_threshold: i64) -> Decimal {
    if subtotal >= &Decimal::from(free_threshold) {
        Decimal::from(0)
    } else {
        fee_for(district)
    }
}

pub fn normalize_phone(phone: &str) -> String {
    let cleaned: String = phone.chars().filter(|c| c.is_ascii_digit() || *c == '+').collect();
    if let Some(rest) = cleaned.strip_prefix("+94") {
        format!("0{rest}")
    } else {
        cleaned
    }
}

pub fn is_valid_sri_lankan_phone(phone: &str) -> bool {
    let normalized = normalize_phone(phone);
    normalized.len() == 10 && normalized.starts_with('0') && normalized.chars().all(|c| c.is_ascii_digit())
}

pub fn slugify(text: &str) -> String {
    let mut slug = String::new();
    let mut last_dash = true;
    for ch in text.chars() {
        if ch.is_ascii_alphanumeric() {
            slug.push(ch.to_ascii_lowercase());
            last_dash = false;
        } else if !last_dash {
            slug.push('-');
            last_dash = true;
        }
    }
    while slug.ends_with('-') {
        slug.pop();
    }
    if slug.is_empty() { "item".to_owned() } else { slug }
}

const DISTRICTS: [&str; 25] = [
    "Ampara",
    "Anuradhapura",
    "Badulla",
    "Batticaloa",
    "Colombo",
    "Galle",
    "Gampaha",
    "Hambantota",
    "Jaffna",
    "Kalutara",
    "Kandy",
    "Kegalle",
    "Kilinochchi",
    "Kurunegala",
    "Mannar",
    "Matale",
    "Matara",
    "Monaragala",
    "Mullaitivu",
    "Nuwara Eliya",
    "Polonnaruwa",
    "Puttalam",
    "Ratnapura",
    "Trincomalee",
    "Vavuniya",
];
