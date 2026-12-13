use laravel::hash::{self, Password};
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::User;
use crate::support::sri_lanka;

pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    Ok(inertia::render(
        "Account/Profile",
        props! {
            name => &user.name,
            email => &user.email,
            phone => user.phone.clone(),
            member_since => user.created_at,
        },
    ))
}

#[laravel::input]
#[validate(authenticated)]
pub struct ProfileForm {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(regex(r"\A(\+94[\s\-]?)?0?\d{9}\z"))]
    pub phone: Option<String>,
}

pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<ProfileForm>,
) -> laravel::Result<Redirect> {
    if let Some(existing) = User::first_where(User::email.eq(form.email.clone())).await?
        && existing.id != user.id
    {
        invalid!(email => "This email is already used by another account.");
    }
    let phone = form
        .phone
        .as_deref()
        .map(sri_lanka::normalize_phone)
        .filter(|p| !p.is_empty());
    update!(user {
        name: &form.name,
        email: &form.email,
        phone,
    })
    .await?;
    Ok(Redirect::back().with("status", "Profile updated."))
}

#[laravel::input]
#[validate(authenticated)]
pub struct PasswordForm {
    #[validate(required)]
    pub current_password: Password,
    #[validate(required, password, confirmed)]
    pub password: Password,
}

pub async fn update_password(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<PasswordForm>,
) -> laravel::Result<Redirect> {
    if !hash::check(&form.current_password, &user.password).await {
        invalid!(current_password => "Your current password is incorrect.");
    }
    update!(user {
        password: &form.password
    })
    .await?;
    Ok(Redirect::back().with("status", "Password changed."))
}
