use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::http::handlers::admin::dashboard;
use crate::http::handlers::shop;
use crate::models::User;
use crate::support::sri_lanka;

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    inertia::render("Auth/Login", props! {})
}

#[laravel::auth::page(home)]
pub async fn show_register() -> Page {
    inertia::render("Auth/Register", props! {})
}

#[laravel::input]
#[validate(anyone)]
pub struct LoginForm {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

pub async fn login(auth: Auth<User>, Valid(form): Valid<LoginForm>) -> laravel::Result<Redirect> {
    let user = auth
        .attempt(&form.email, &form.password)
        .remember(form.remember)
        .await?;
    if user.is_admin {
        Ok(Redirect::intended(dashboard::index, ()))
    } else {
        Ok(Redirect::intended(shop::index, ()))
    }
}

#[laravel::input]
#[validate(anyone)]
pub struct RegisterForm {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    pub email: String,
    #[validate(regex(r"\A(\+94\d{9}|0\d{9})\z"))]
    pub phone: Option<String>,
    #[validate(required, password, confirmed)]
    pub password: Password,
}

pub async fn register(auth: Auth<User>, Valid(form): Valid<RegisterForm>) -> laravel::Result<Redirect> {
    let phone = form
        .phone
        .as_deref()
        .map(sri_lanka::normalize_phone)
        .filter(|p| !p.is_empty());
    let user = create!(User {
        name: &form.name,
        email: &form.email,
        password: &form.password,
        phone,
    })
    .await?;

    auth.login(&user).await?;
    Ok(Redirect::to("/").with("status", "Welcome! Your account is ready."))
}

pub async fn logout(auth: Auth<User>, inertia: laravel::inertia::Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();
    Ok(Redirect::to("/"))
}
