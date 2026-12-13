use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;

use crate::models::{Review, ReviewPolicy, User};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(ReviewPolicy::manage, ()).await?;
    let reviews = Review::query()
        .with((Review::product, Review::user))
        .order_by(Review::created_at.desc())
        .paginate(25)
        .await?;
    Ok(inertia::render("Admin/Reviews/Index", props! { reviews }))
}

pub async fn toggle_visible(review: Review, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(ReviewPolicy::manage, ()).await?;
    let mut review = review;
    let visible = !review.is_visible;
    update!(review { is_visible: visible }).await?;
    Ok(Redirect::back().with("status", if visible { "Review published." } else { "Review hidden." }))
}

pub async fn destroy(review: Review, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(ReviewPolicy::manage, ()).await?;
    review.delete().await?;
    Ok(Redirect::back().with("status", "Review deleted."))
}
