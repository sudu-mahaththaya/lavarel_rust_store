use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::models::{Category, CategoryPolicy, User};
use crate::support::sri_lanka;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(CategoryPolicy::create, ()).await?;
    let categories = Category::query()
        .with_count(Category::products)
        .order_by(Category::sort_order.asc())
        .order_by(Category::name.asc())
        .get()
        .await?;
    Ok(inertia::render("Admin/Categories/Index", props! { categories }))
}

#[laravel::input]
#[validate(authenticated)]
pub struct CategoryForm {
    #[validate(required, max_length(255), unique(Category::name))]
    pub name: String,
    pub description: Option<String>,
    #[serde(default)]
    pub sort_order: i64,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<CategoryForm>,
) -> laravel::Result<Redirect> {
    user.authorize(CategoryPolicy::create, ()).await?;
    create!(Category {
        name: &form.name,
        slug: sri_lanka::slugify(&form.name),
        description: form.description,
        sort_order: form.sort_order,
    })
    .await?;
    Ok(Redirect::back().with("status", "Category created."))
}

pub async fn destroy(category: Category, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(CategoryPolicy::delete, ()).await?;
    category.delete().await?;
    Ok(Redirect::back().with("status", "Category deleted. Products keep no category."))
}
