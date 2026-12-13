use laravel::model::create;
use laravel::prelude::*;

use crate::models::NewsletterSubscriber;

#[laravel::input]
#[validate(anyone)]
pub struct SubscribeNewsletter {
    #[validate(required, email)]
    pub email: String,
}

pub async fn store(Valid(form): Valid<SubscribeNewsletter>) -> laravel::Result<Redirect> {
    let email = form.email.trim().to_lowercase();
    let existing = NewsletterSubscriber::first_where(NewsletterSubscriber::email.eq(email.clone())).await?;
    if existing.is_none() {
        create!(NewsletterSubscriber { email }).await?;
    }
    Ok(Redirect::back().with(
        "status",
        "You're subscribed! We'll send deals and new arrivals to your inbox.",
    ))
}
