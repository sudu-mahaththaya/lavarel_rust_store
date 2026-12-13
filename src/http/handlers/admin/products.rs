use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;

use crate::models::{Category, Product, ProductPolicy, User};
use crate::support::sri_lanka;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(ProductPolicy::create, ()).await?;
    let products = Product::query()
        .with(Product::category)
        .order_by(Product::created_at.desc())
        .order_by(Product::id.desc())
        .paginate(20)
        .await?;
    Ok(inertia::render("Admin/Products/Index", props! { products }))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(ProductPolicy::create, ()).await?;
    let categories = Category::query().order_by(Category::name.asc()).get().await?;
    Ok(inertia::render(
        "Admin/Products/Create",
        props! { categories, product => None::<Product> },
    ))
}

#[laravel::input]
#[validate(authenticated)]
pub struct ProductForm {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, max_length(64))]
    pub sku: String,
    #[validate(exists(Category::id))]
    pub category_id: Option<u64>,
    pub description: Option<String>,
    #[validate(required)]
    pub price: Decimal,
    pub compare_at_price: Option<Decimal>,
    #[validate(min_value(0))]
    pub stock: i64,
    #[validate(max_length(2048))]
    pub image_url: Option<String>,
    #[validate(max_length(4000))]
    pub features: Option<String>,
    #[validate(image, max_kilobytes(4096))]
    pub image: Option<UploadedFile>,
    #[serde(default = "default_true")]
    pub is_active: bool,
    #[serde(default)]
    pub is_featured: bool,
    #[serde(default)]
    pub is_offer: bool,
}

fn default_true() -> bool {
    true
}

async fn uploaded_image_url(image: Option<UploadedFile>) -> laravel::Result<Option<String>> {
    match image {
        Some(file) => {
            let path = file.store("products").await?;
            let filename = path.rsplit('/').next().unwrap_or(&path).to_owned();
            Ok(Some(format!("/uploads/{filename}")))
        }
        None => Ok(None),
    }
}

fn slug_for(name: &str, sku: &str) -> String {
    sri_lanka::slugify(&format!("{name} {sku}"))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<ProductForm>,
) -> laravel::Result<Redirect> {
    user.authorize(ProductPolicy::create, ()).await?;
    if Product::query()
        .filter(Product::sku.eq(form.sku.clone()))
        .exists()
        .await?
    {
        laravel::validation::invalid!(sku => "This SKU is already used by another product.");
    }
    let image_url = match uploaded_image_url(form.image).await? {
        Some(uploaded) => Some(uploaded),
        None => form.image_url.clone(),
    };
    let product = create!(Product {
        category_id: form.category_id,
        name: &form.name,
        slug: slug_for(&form.name, &form.sku),
        sku: &form.sku,
        description: form.description,
        price: form.price,
        compare_at_price: form.compare_at_price,
        stock: form.stock,
        image_url,
        is_active: form.is_active,
        is_featured: form.is_featured,
        is_offer: form.is_offer,
        features: form.features.clone(),
    })
    .await?;
    let _ = product;
    Ok(Redirect::to("/admin/products").with("status", "Product created."))
}

pub async fn edit(product: Product, Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(ProductPolicy::update, ()).await?;
    let categories = Category::query().order_by(Category::name.asc()).get().await?;
    let product = Product::query()
        .with(Product::category)
        .filter(Product::id.eq(product.id))
        .first_or_fail()
        .await?;
    Ok(inertia::render("Admin/Products/Edit", props! { categories, product }))
}

pub async fn update(
    mut product: Product,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<ProductForm>,
) -> laravel::Result<Redirect> {
    user.authorize(ProductPolicy::update, ()).await?;
    if Product::query()
        .filter(Product::sku.eq(form.sku.clone()) & Product::id.ne(product.id))
        .exists()
        .await?
    {
        laravel::validation::invalid!(sku => "This SKU is already used by another product.");
    }
    let image_url = match uploaded_image_url(form.image).await? {
        Some(uploaded) => Some(uploaded),
        None => form.image_url.clone(),
    };
    let slug = slug_for(&form.name, &form.sku);
    update!(product {
        category_id: form.category_id,
        name: &form.name,
        slug,
        sku: &form.sku,
        description: form.description,
        price: form.price,
        compare_at_price: form.compare_at_price,
        stock: form.stock,
        image_url,
        is_active: form.is_active,
        is_featured: form.is_featured,
        is_offer: form.is_offer,
        features: form.features.clone(),
    })
    .await?;
    Ok(Redirect::to("/admin/products").with("status", "Product updated."))
}

pub async fn destroy(product: Product, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    user.authorize(ProductPolicy::delete, ()).await?;
    product.delete().await?;
    Ok(Redirect::to("/admin/products").with("status", "Product deleted."))
}
