use laravel::model::create;
use laravel::prelude::*;

use crate::models::{Product, Review, ReviewPolicy, User};

#[laravel::input]
#[validate(authenticated)]
pub struct StoreReview {
    #[validate(required, exists(Product::id))]
    pub product_id: u64,
    #[validate(required, min_value(1), max_value(5))]
    pub rating: i64,
    #[validate(max_length(255))]
    pub title: Option<String>,
    #[validate(required, max_length(2000))]
    pub body: String,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreReview>,
) -> laravel::Result<Redirect> {
    create!(Review {
        product_id: form.product_id,
        user_id: user.id,
        rating: form.rating,
        title: form.title,
        body: &form.body,
    })
    .await?;
    Ok(Redirect::back().with("status", "Thank you! Your review was published."))
}

pub async fn destroy(review: Review, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(ReviewPolicy::delete, &review).await?;
    review.delete().await?;
    Ok(Redirect::back().with("status", "Review deleted."))
}
