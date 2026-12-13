use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{Address, User};
use crate::support::sri_lanka;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let addresses = Address::query()
        .filter(Address::user_id.eq(user.id))
        .order_by(Address::is_default.desc())
        .order_by(Address::id.asc())
        .get()
        .await?;
    Ok(inertia::render(
        "Account/Addresses",
        props! {
            addresses,
            districts => sri_lanka::districts(),
            full_name => &user.name,
            phone => user.phone.clone(),
        },
    ))
}

#[laravel::input]
#[validate(authenticated)]
pub struct AddressForm {
    #[validate(required, max_length(64))]
    pub label: String,
    #[validate(required, max_length(255))]
    pub full_name: String,
    #[validate(required, regex(r"\A(\+94[\s\-]?)?0?\d{9}\z"))]
    pub phone: String,
    #[validate(required, max_length(500))]
    pub address_line: String,
    #[validate(required, max_length(255))]
    pub city: String,
    #[validate(required, max_length(255))]
    pub district: String,
    #[validate(max_length(20))]
    pub postal_code: Option<String>,
    #[serde(default)]
    pub is_default: bool,
}

async fn own_address(user: &User, address: &Address) -> laravel::Result<()> {
    if address.user_id != user.id {
        return Err(laravel::abort(404));
    }
    Ok(())
}

async fn clear_defaults(user_id: u64) -> laravel::Result<()> {
    let mut defaults = Address::query()
        .filter(Address::user_id.eq(user_id) & Address::is_default.eq(true))
        .get()
        .await?;
    for default in defaults.iter_mut() {
        update!(default { is_default: false }).await?;
    }
    Ok(())
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<AddressForm>,
) -> laravel::Result<Redirect> {
    if !sri_lanka::is_valid_district(&form.district) {
        invalid!(district => "Please choose a district in Sri Lanka.");
    }
    let phone = sri_lanka::normalize_phone(&form.phone);
    if !sri_lanka::is_valid_sri_lankan_phone(&phone) {
        invalid!(phone => "Enter a valid Sri Lankan mobile number, e.g. 0771234567.");
    }
    if form.is_default {
        clear_defaults(user.id).await?;
    }
    create!(Address {
        user_id: user.id,
        label: &form.label,
        full_name: &form.full_name,
        phone: &phone,
        address_line: &form.address_line,
        city: &form.city,
        district: &form.district,
        postal_code: form.postal_code,
        is_default: form.is_default,
    })
    .await?;
    Ok(Redirect::back().with("status", "Address saved."))
}

pub async fn update(
    address: Address,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<AddressForm>,
) -> laravel::Result<Redirect> {
    own_address(&user, &address).await?;
    if !sri_lanka::is_valid_district(&form.district) {
        invalid!(district => "Please choose a district in Sri Lanka.");
    }
    let phone = sri_lanka::normalize_phone(&form.phone);
    if !sri_lanka::is_valid_sri_lankan_phone(&phone) {
        invalid!(phone => "Enter a valid Sri Lankan mobile number, e.g. 0771234567.");
    }
    if form.is_default {
        clear_defaults(user.id).await?;
    }
    let mut address = address;
    update!(address {
        label: &form.label,
        full_name: &form.full_name,
        phone: &phone,
        address_line: &form.address_line,
        city: &form.city,
        district: &form.district,
        postal_code: form.postal_code,
        is_default: form.is_default,
    })
    .await?;
    Ok(Redirect::back().with("status", "Address updated."))
}

pub async fn destroy(address: Address, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    own_address(&user, &address).await?;
    address.delete().await?;
    Ok(Redirect::back().with("status", "Address removed."))
}

pub async fn set_default(address: Address, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    own_address(&user, &address).await?;
    clear_defaults(user.id).await?;
    let mut address = address;
    update!(address { is_default: true }).await?;
    Ok(Redirect::back().with("status", "Default address updated."))
}
