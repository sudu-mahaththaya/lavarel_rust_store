use laravel::inertia::{self, Page, props};

use crate::config::store::Store;

pub async fn about(store: laravel::config::Section<Store>) -> laravel::Result<Page> {
    Ok(inertia::render("Info/About", props! { shop => &*store }))
}

pub async fn contact(store: laravel::config::Section<Store>) -> laravel::Result<Page> {
    Ok(inertia::render("Info/Contact", props! { shop => &*store }))
}

pub async fn policies(store: laravel::config::Section<Store>) -> laravel::Result<Page> {
    Ok(inertia::render("Info/Policies", props! { shop => &*store }))
}
