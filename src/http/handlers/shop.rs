use std::collections::HashMap;

use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Category, Product, Review, User, WishlistItem};
use crate::support::sri_lanka;

#[laravel::query]
pub struct ShopFilters {
    pub search: Option<String>,
    pub category: Option<u64>,
    pub sort: Option<String>,
    pub min_price: Option<Decimal>,
    pub max_price: Option<Decimal>,
    pub in_stock: Option<bool>,
    pub on_sale: Option<bool>,
}

#[derive(Clone, Serialize)]
pub struct RatingSummary {
    pub product_id: u64,
    pub average: f64,
    pub count: u64,
}

async fn rating_summaries(products: &[Product]) -> laravel::Result<Vec<RatingSummary>> {
    if products.is_empty() {
        return Ok(Vec::new());
    }
    let ids: Vec<u64> = products.iter().map(|p| p.id).collect();
    let reviews = Review::query()
        .filter(Review::product_id.is_in(ids) & Review::is_visible.eq(true))
        .get()
        .await?;
    let mut sums: HashMap<u64, (i64, u64)> = HashMap::new();
    for review in &reviews {
        let entry = sums.entry(review.product_id).or_insert((0, 0));
        entry.0 += review.rating;
        entry.1 += 1;
    }
    Ok(sums
        .into_iter()
        .map(|(product_id, (sum, count))| RatingSummary {
            product_id,
            average: (sum as f64 / count as f64 * 10.0).round() / 10.0,
            count,
        })
        .collect())
}

pub async fn index(auth: Auth<User>, Query(filters): Query<ShopFilters>) -> laravel::Result<Page> {
    let mut query = Product::query()
        .filter(Product::is_active.eq(true))
        .with(Product::category);

    if let Some(search) = filters.search.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(Product::name.contains(search) | Product::sku.contains(search));
    }
    if let Some(category_id) = filters.category {
        query = query.filter(Product::category_id.eq(category_id));
    }
    if let Some(min) = &filters.min_price {
        query = query.filter(Product::price.ge(min.clone()));
    }
    if let Some(max) = &filters.max_price {
        query = query.filter(Product::price.le(max.clone()));
    }
    if filters.in_stock == Some(true) {
        query = query.filter(Product::stock.gt(0));
    }
    // Offers are admin-decided: only products the admin flagged as offers appear here,
    // never an automatic discount based on compare-at price.
    if filters.on_sale == Some(true) {
        query = query.filter(Product::is_offer.eq(true));
    }

    let products = if filters.sort.as_deref() == Some("rating") {
        let mut all = query.get().await?;
        let summaries = rating_summaries(&all).await?;
        let by_product: HashMap<u64, f64> = summaries.iter().map(|s| (s.product_id, s.average)).collect();
        all.sort_by(|a, b| {
            let ra = by_product.get(&a.id).copied().unwrap_or(0.0);
            let rb = by_product.get(&b.id).copied().unwrap_or(0.0);
            rb.partial_cmp(&ra)
                .unwrap_or(std::cmp::Ordering::Equal)
                .then(b.id.cmp(&a.id))
        });
        let total = all.len() as u64;
        let current = laravel::pagination::current_page();
        let start = ((current - 1) * 24) as usize;
        let slice: Vec<Product> = all.into_iter().skip(start).take(24).collect();
        laravel::pagination::Paginator::new(slice, total, 24, current)
    } else {
        let query = match filters.sort.as_deref() {
            Some("price_asc") => query.order_by(Product::price.asc()),
            Some("price_desc") => query.order_by(Product::price.desc()),
            Some("name") => query.order_by(Product::name.asc()),
            _ => query.order_by(Product::created_at.desc()).order_by(Product::id.desc()),
        };
        query.paginate(24).await?
    };

    let ratings = rating_summaries(products.items()).await?;

    let categories = Category::query()
        .order_by(Category::sort_order.asc())
        .order_by(Category::name.asc())
        .get()
        .await?;

    // Offers rail: only products the admin flagged as offers (biggest % off first).
    let mut deals = Product::query()
        .filter(Product::is_active.eq(true) & Product::is_offer.eq(true) & Product::stock.gt(0))
        .with(Product::category)
        .get()
        .await?;
    deals.sort_by(|a, b| discount_pct(a).cmp(&discount_pct(b)).reverse());
    deals.truncate(8);
    let deal_ratings = rating_summaries(&deals).await?;

    let featured = Product::query()
        .filter(Product::is_active.eq(true) & Product::is_featured.eq(true))
        .with(Product::category)
        .order_by(Product::created_at.desc())
        .limit(8)
        .get()
        .await?;
    let featured_ratings = rating_summaries(&featured).await?;

    let wishlist_ids: Vec<u64> = match auth.user().await? {
        Some(user) => WishlistItem::query()
            .filter(WishlistItem::user_id.eq(user.id))
            .get()
            .await?
            .iter()
            .map(|item| item.product_id)
            .collect(),
        None => Vec::new(),
    };

    Ok(inertia::render(
        "Shop/Index",
        props! {
            products,
            ratings,
            deals,
            deal_ratings,
            featured,
            featured_ratings,
            categories,
            wishlist_ids,
            search => filters.search,
            category => filters.category,
            sort => filters.sort,
            min_price => filters.min_price,
            max_price => filters.max_price,
            in_stock => filters.in_stock,
            on_sale => filters.on_sale,
        },
    ))
}

fn discount_pct(product: &Product) -> i64 {
    let Some(compare) = &product.compare_at_price else {
        return 0;
    };
    if *compare <= Decimal::from(0) {
        return 0;
    }
    ((compare - &product.price) * Decimal::from(100) / compare)
        .to_i64()
        .unwrap_or(0)
}

#[laravel::query]
pub struct SuggestionQuery {
    pub q: Option<String>,
}

#[derive(Serialize)]
pub struct Suggestion {
    pub name: String,
    pub slug: String,
    pub price: Decimal,
    pub image_url: Option<String>,
}

pub async fn suggestions(Query(query): Query<SuggestionQuery>) -> laravel::Result<Json<Vec<Suggestion>>> {
    let term = query.q.as_deref().unwrap_or("").trim();
    if term.is_empty() {
        return Ok(Json(Vec::new()));
    }
    let products = Product::query()
        .filter(Product::is_active.eq(true) & (Product::name.contains(term) | Product::sku.contains(term)))
        .order_by(Product::name.asc())
        .limit(6)
        .get()
        .await?;
    Ok(Json(
        products
            .into_iter()
            .map(|p| Suggestion {
                name: p.name,
                slug: p.slug,
                price: p.price,
                image_url: p.image_url,
            })
            .collect(),
    ))
}

pub async fn show(auth: Auth<User>, Params(slug): Params<String>) -> laravel::Result<Page> {
    let product = Product::query()
        .with(Product::category)
        .filter(Product::slug.eq(slug) & Product::is_active.eq(true))
        .first_or_fail()
        .await?;

    let related = Product::query()
        .filter(Product::is_active.eq(true) & Product::category_id.eq(product.category_id) & Product::id.ne(product.id))
        .with(Product::category)
        .limit(4)
        .get()
        .await?;

    let reviews = Review::query()
        .with(Review::user)
        .filter(Review::product_id.eq(product.id) & Review::is_visible.eq(true))
        .order_by(Review::created_at.desc())
        .order_by(Review::id.desc())
        .get()
        .await?;
    let reviews_count = reviews.len() as i64;
    let rating_sum: i64 = reviews.iter().map(|r| r.rating).sum();
    let rating_average = if reviews_count > 0 {
        (rating_sum as f64 / reviews_count as f64 * 10.0).round() / 10.0
    } else {
        0.0
    };

    let user = auth.user().await?;
    let in_wishlist = match &user {
        Some(u) => WishlistItem::first_where(WishlistItem::user_id.eq(u.id) & WishlistItem::product_id.eq(product.id))
            .await?
            .is_some(),
        None => false,
    };

    let related_ratings = rating_summaries(&related).await?;

    Ok(inertia::render(
        "Shop/Show",
        props! {
            product,
            related,
            related_ratings,
            reviews,
            rating_average,
            reviews_count,
            in_wishlist,
            current_user_id => user.as_ref().map(|u| u.id),
            districts => sri_lanka::districts(),
        },
    ))
}
