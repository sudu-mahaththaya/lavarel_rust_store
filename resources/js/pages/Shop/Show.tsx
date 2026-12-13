import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import ProductCard, { discountPercent } from '../../components/ProductCard';
import Stars from '../../components/Stars';
import AppLayout from '../../layouts/AppLayout';
import { formatLKR } from '../../lib/money';
import type { DistrictFee, Product, RatingSummary, Review, SharedProps } from '../../types';

interface Props {
    product: Product;
    related: Product[];
    related_ratings: RatingSummary[];
    reviews: Review[];
    rating_average: number;
    reviews_count: number;
    in_wishlist: boolean;
    current_user_id?: number | null;
    districts?: DistrictFee[];
}

const FREE_THRESHOLD = 5000;

export default function Show({
    product,
    related,
    related_ratings,
    reviews,
    rating_average,
    reviews_count,
    in_wishlist,
    current_user_id,
    districts = [],
}: Props) {
    const shopPhone = (usePage().props as unknown as SharedProps).shop?.phone;
    const [quantity, setQuantity] = useState(1);
    const form = useForm({ product_id: product.id, quantity: 1 });
    const outOfStock = product.stock <= 0;
    const reviewForm = useForm({ product_id: product.id, rating: 5, title: '', body: '' });
    const [district, setDistrict] = useState('');
    const pct = discountPercent(product);

    const submitReview = (e: React.FormEvent) => {
        e.preventDefault();
        reviewForm.post('/reviews', { onSuccess: () => reviewForm.reset('title', 'body') });
    };

    const addToCart = (buyNow: boolean) => {
        form.transform(() => ({ product_id: product.id, quantity }));
        form.post('/cart/items', {
            preserveScroll: !buyNow,
            onSuccess: () => {
                if (buyNow) {
                    router.visit('/checkout');
                } else {
                    window.dispatchEvent(new CustomEvent('kdx:toast', { detail: `${product.name} added to cart` }));
                }
            },
        });
    };

    const feeForDistrict = useMemo(() => {
        const found = districts.find((d) => d.district === district);
        if (!found) return null;
        const subtotal = Number(product.price) * quantity;
        return subtotal >= FREE_THRESHOLD ? 0 : Number(found.fee);
    }, [districts, district, product.price, quantity]);

    const distribution = useMemo(() => {
        const counts = [0, 0, 0, 0, 0];
        for (const r of reviews) counts[r.rating - 1] = (counts[r.rating - 1] ?? 0) + 1;
        return counts;
    }, [reviews]);

    return (
        <AppLayout>
            <Head title={`${product.name} — KDXStore`} />

            <nav className="flex flex-wrap items-center gap-1.5 text-sm text-zinc-500" aria-label="Breadcrumb">
                <Link href="/" className="font-medium hover:text-brand-700">
                    Home
                </Link>
                <span>/</span>
                {product.category && (
                    <>
                        <Link href={`/?category=${product.category.id}`} className="font-medium hover:text-brand-700">
                            {product.category.name}
                        </Link>
                        <span>/</span>
                    </>
                )}
                <span className="font-semibold text-zinc-800">{product.name}</span>
            </nav>

            <div className="mt-5 grid gap-8 lg:grid-cols-2">
                <div className="group relative overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-sm">
                    {product.image_url ? (
                        <img
                            src={product.image_url}
                            alt={product.name}
                            className="aspect-square w-full object-cover transition duration-700 hover:scale-105"
                        />
                    ) : (
                        <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-stone-100 to-brand-50 text-9xl">
                            📦
                        </div>
                    )}
                    {pct > 0 && (
                        <span className="absolute top-4 left-4 rounded-full bg-gradient-to-r from-red-600 to-rose-500 px-3 py-1.5 text-sm font-extrabold text-white shadow-lg">
                            SAVE {pct}%
                        </span>
                    )}
                    {product.is_featured && (
                        <span className="absolute bottom-4 left-4 rounded-full bg-amber-400 px-3 py-1.5 text-sm font-extrabold text-amber-950 shadow">
                            ★ Featured pick
                        </span>
                    )}
                </div>

                <div className="animate-fade-up">
                    {product.category?.name && (
                        <p className="text-sm font-bold tracking-widest text-brand-700 uppercase">
                            {product.category.name}
                        </p>
                    )}
                    <h1 className="mt-1 text-3xl font-black sm:text-4xl">{product.name}</h1>
                    {reviews_count > 0 ? (
                        <a href="#reviews" className="mt-2 flex items-center gap-2 text-sm">
                            <Stars rating={rating_average} />
                            <strong>{rating_average.toFixed(1)}</strong>
                            <span className="text-zinc-500 underline decoration-dotted">
                                {reviews_count} review{reviews_count === 1 ? '' : 's'}
                            </span>
                        </a>
                    ) : (
                        <p className="mt-2 text-sm text-zinc-400">No reviews yet — be the first!</p>
                    )}
                    <p className="mt-1 text-sm text-zinc-500">
                        SKU: {product.sku} ·{' '}
                        {outOfStock ? (
                            <span className="font-bold text-red-600">Out of stock</span>
                        ) : product.stock <= 5 ? (
                            <span className="font-bold text-red-600">Only {product.stock} left in stock</span>
                        ) : (
                            <span className="font-semibold text-brand-700">✓ {product.stock} in stock</span>
                        )}
                    </p>

                    <div className="mt-4 flex flex-wrap items-baseline gap-3">
                        <span className="text-4xl font-black text-brand-900">{formatLKR(product.price)}</span>
                        {product.compare_at_price && (
                            <>
                                <span className="text-lg text-zinc-400 line-through">
                                    {formatLKR(product.compare_at_price)}
                                </span>
                                <span className="rounded-full bg-red-50 px-2 py-0.5 text-sm font-bold text-red-600">
                                    −{pct}% today
                                </span>
                            </>
                        )}
                    </div>
                    {pct > 0 && product.compare_at_price && (
                        <p className="mt-1 text-sm font-semibold text-red-600">
                            You save {formatLKR(Number(product.compare_at_price) - Number(product.price))} on this item!
                        </p>
                    )}

                    {product.description && <p className="mt-4 leading-relaxed text-zinc-700">{product.description}</p>}

                    {product.features && product.features.split('\n').filter(Boolean).length > 0 && (
                        <div className="mt-5">
                            <h2 className="text-sm font-extrabold tracking-wide text-zinc-900 uppercase">Highlights</h2>
                            <ul className="mt-2.5 space-y-2">
                                {product.features
                                    .split('\n')
                                    .map((line) => line.trim())
                                    .filter(Boolean)
                                    .map((line) => (
                                        <li key={line} className="flex gap-2.5 text-sm text-zinc-700">
                                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
                                                ✓
                                            </span>
                                            <span>{line}</span>
                                        </li>
                                    ))}
                            </ul>
                        </div>
                    )}

                    <div className="mt-6 space-y-3 rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-4 text-sm">
                        <p className="font-extrabold text-brand-900">💳 Payment options</p>
                        <ul className="space-y-1.5 text-brand-950">
                            <li>
                                <strong>Cash on Delivery</strong> — pay {formatLKR(product.price)} to the courier at
                                your door (plus delivery fee).
                            </li>
                            <li>
                                <strong>Bank Transfer</strong> — pay in advance and upload your receipt at checkout.
                            </li>
                        </ul>
                        <label className="block font-medium text-brand-950">
                            🚚 Delivery fee to your district
                            <select
                                value={district}
                                onChange={(e) => setDistrict(e.target.value)}
                                className="mt-1 block w-full rounded-2xl border border-brand-200 bg-white px-3 py-2.5 outline-none focus:border-brand-500"
                            >
                                <option value="">Choose your district…</option>
                                {districts.map((d) => (
                                    <option key={d.district} value={d.district}>
                                        {d.district} — {formatLKR(d.fee)}
                                    </option>
                                ))}
                            </select>
                        </label>
                        {feeForDistrict !== null && (
                            <p className="animate-pop font-semibold text-brand-900">
                                {feeForDistrict === 0
                                    ? '🎉 FREE delivery for this quantity!'
                                    : `Delivery: ${formatLKR(feeForDistrict)} · arrives in 2–4 working days. Add ${formatLKR(FREE_THRESHOLD - Number(product.price) * quantity)} more for FREE delivery.`}
                            </p>
                        )}
                    </div>

                    {(form.errors.product_id || form.errors.quantity) && (
                        <p className="mt-3 text-sm font-medium text-red-600">
                            {form.errors.product_id ?? form.errors.quantity}
                        </p>
                    )}

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        <div className="flex items-center rounded-full border border-stone-300 bg-white">
                            <button
                                type="button"
                                aria-label="Decrease quantity"
                                disabled={outOfStock || quantity <= 1}
                                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                className="px-3.5 py-2.5 text-lg font-bold disabled:text-zinc-300"
                            >
                                −
                            </button>
                            <input
                                type="number"
                                min={1}
                                max={Math.max(product.stock, 1)}
                                disabled={outOfStock}
                                value={quantity}
                                onChange={(e) =>
                                    setQuantity(
                                        Math.min(Math.max(product.stock, 1), Math.max(1, Number(e.target.value) || 1)),
                                    )
                                }
                                className="w-12 text-center font-bold outline-none"
                                aria-label="Quantity"
                            />
                            <button
                                type="button"
                                aria-label="Increase quantity"
                                disabled={outOfStock || quantity >= product.stock}
                                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                                className="px-3.5 py-2.5 text-lg font-bold disabled:text-zinc-300"
                            >
                                +
                            </button>
                        </div>

                        <button
                            type="button"
                            disabled={outOfStock || form.processing}
                            onClick={() => addToCart(false)}
                            className="btn-shine flex-1 rounded-full bg-brand-700 px-6 py-3.5 font-extrabold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-800 active:scale-[0.98] disabled:bg-zinc-300 sm:flex-none"
                        >
                            {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                        <button
                            type="button"
                            disabled={outOfStock || form.processing}
                            onClick={() => addToCart(true)}
                            className="btn-shine flex-1 rounded-full bg-amber-400 px-6 py-3.5 font-extrabold text-amber-950 shadow-lg shadow-amber-400/40 transition hover:bg-amber-300 active:scale-[0.98] disabled:bg-zinc-300 sm:flex-none"
                        >
                            Buy Now — COD
                        </button>
                        <button
                            type="button"
                            title={current_user_id ? 'Save to wishlist' : 'Login to save to wishlist'}
                            onClick={() => {
                                if (!current_user_id) router.visit('/login');
                                else
                                    router.post(
                                        '/wishlist/toggle',
                                        { product_id: product.id },
                                        { preserveScroll: true },
                                    );
                            }}
                            className="rounded-full border border-stone-300 bg-white px-4 py-3 font-semibold transition hover:border-red-400 active:scale-95"
                        >
                            {in_wishlist ? '♥ Saved' : '♡ Wishlist'}
                        </button>
                    </div>

                    <div className="mt-6 grid grid-cols-3 gap-2 text-center text-xs font-semibold text-zinc-600">
                        <div className="rounded-2xl bg-stone-100/80 px-2 py-3">
                            <span className="text-lg">💵</span>
                            <p className="mt-1">Pay cash on delivery</p>
                        </div>
                        <Link
                            href="/track"
                            className="rounded-2xl bg-stone-100/80 px-2 py-3 transition hover:bg-brand-50"
                        >
                            <span className="text-lg">↩️</span>
                            <p className="mt-1">Track your order</p>
                        </Link>
                        <a
                            href={`tel:${(shopPhone ?? '').replace(/\s/g, '')}`}
                            className="rounded-2xl bg-stone-100/80 px-2 py-3 transition hover:bg-brand-50"
                        >
                            <span className="text-lg">📞</span>
                            <p className="mt-1">Call to confirm</p>
                        </a>
                    </div>
                    <p className="mt-3 text-center text-xs text-zinc-500">
                        Changed your mind? See our{' '}
                        <Link href="/policies" className="font-semibold text-brand-700 hover:underline">
                            7-day returns policy
                        </Link>
                        .
                    </p>
                </div>
            </div>

            <section id="reviews" className="mt-14 scroll-mt-32">
                <h2 className="text-2xl font-black">
                    Customer Reviews{' '}
                    {reviews_count > 0 && (
                        <span className="text-base font-semibold text-zinc-500">
                            — {rating_average.toFixed(1)} average from {reviews_count} review
                            {reviews_count === 1 ? '' : 's'}
                        </span>
                    )}
                </h2>

                {reviews_count > 0 && (
                    <div className="mt-4 flex max-w-md flex-col gap-1 rounded-3xl border border-stone-200 bg-white p-5">
                        {[5, 4, 3, 2, 1].map((star) => {
                            const count = distribution[star - 1] ?? 0;
                            const pctBar = reviews_count > 0 ? Math.round((count / reviews_count) * 100) : 0;
                            return (
                                <div key={star} className="flex items-center gap-2 text-xs font-medium">
                                    <span className="w-6">{star} ★</span>
                                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100">
                                        <span
                                            className="block h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-500"
                                            style={{ width: `${pctBar}%` }}
                                        />
                                    </span>
                                    <span className="w-10 text-right text-zinc-500">{pctBar}%</span>
                                </div>
                            );
                        })}
                    </div>
                )}

                {reviews.length === 0 ? (
                    <p className="mt-4 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center text-zinc-500">
                        No reviews yet — be the first to share your experience.
                    </p>
                ) : (
                    <div className="mt-4 space-y-3">
                        {reviews.map((review) => (
                            <article
                                key={review.id}
                                className="card-lift rounded-3xl border border-stone-200 bg-white p-5"
                            >
                                <div className="flex flex-wrap items-center gap-2 text-sm">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-teal-500 font-bold text-white">
                                        {(review.user?.name ?? 'C').charAt(0)}
                                    </span>
                                    <Stars rating={review.rating} />
                                    <strong>{review.user?.name ?? 'Customer'}</strong>
                                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                                        Verified buyer*
                                    </span>
                                    {review.title && (
                                        <span className="font-semibold text-zinc-700">— {review.title}</span>
                                    )}
                                    <span className="text-xs text-zinc-400">
                                        {review.created_at
                                            ? new Date(review.created_at).toLocaleDateString('en-LK')
                                            : ''}
                                    </span>
                                    {current_user_id === review.user_id && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (confirm('Delete your review?'))
                                                    router.delete(`/reviews/${review.id}`);
                                            }}
                                            className="ml-auto text-xs font-medium text-red-600 hover:underline"
                                        >
                                            Delete mine
                                        </button>
                                    )}
                                </div>
                                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{review.body}</p>
                            </article>
                        ))}
                    </div>
                )}
                {current_user_id ? (
                    <form
                        onSubmit={submitReview}
                        className="mt-6 max-w-2xl rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
                    >
                        <h3 className="font-extrabold">Write a Review</h3>
                        <label className="mt-4 block text-sm font-medium">
                            Your Rating *
                            <span className="mt-1 flex gap-1" aria-label="Star rating">
                                {[1, 2, 3, 4, 5].map((value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => reviewForm.setData('rating', value)}
                                        className={`text-3xl transition hover:scale-125 ${
                                            value <= reviewForm.data.rating ? 'text-amber-500' : 'text-stone-300'
                                        }`}
                                    >
                                        ★
                                    </button>
                                ))}
                            </span>
                            {reviewForm.errors.rating && (
                                <span className="text-red-600">{reviewForm.errors.rating}</span>
                            )}
                        </label>
                        <label className="mt-4 block text-sm font-medium">
                            Title
                            <input
                                className="mt-1 w-full rounded-2xl border border-stone-300 bg-white px-3 py-2.5 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                                value={reviewForm.data.title}
                                onChange={(e) => reviewForm.setData('title', e.target.value)}
                                placeholder="Optional headline"
                            />
                        </label>
                        <label className="mt-4 block text-sm font-medium">
                            Your Review *
                            <textarea
                                rows={3}
                                className="mt-1 w-full rounded-2xl border border-stone-300 bg-white px-3 py-2.5 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                                value={reviewForm.data.body}
                                onChange={(e) => reviewForm.setData('body', e.target.value)}
                                placeholder="How was the product? Delivery experience?"
                                required
                            />
                            {reviewForm.errors.body && <span className="text-red-600">{reviewForm.errors.body}</span>}
                        </label>
                        <button
                            type="submit"
                            disabled={reviewForm.processing}
                            className="btn-shine mt-4 rounded-full bg-brand-700 px-6 py-3 font-bold text-white transition hover:bg-brand-800 active:scale-95 disabled:bg-zinc-300"
                        >
                            Publish Review
                        </button>
                    </form>
                ) : (
                    <p className="mt-6 text-sm text-zinc-600">
                        <Link href="/login" className="font-semibold text-brand-700">
                            Login
                        </Link>{' '}
                        to write a review.
                    </p>
                )}
            </section>

            {related.length > 0 && (
                <section className="mt-14">
                    <h2 className="text-2xl font-black">You may also like</h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {related.map((item) => (
                            <ProductCard
                                key={item.id}
                                product={item}
                                rating={related_ratings.find((r) => r.product_id === item.id) ?? null}
                                isLoggedIn={Boolean(current_user_id)}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* Sticky mobile buy bar */}
            {!outOfStock && (
                <div className="fixed inset-x-0 bottom-[4.25rem] z-30 border-t border-stone-200 bg-white/95 px-4 py-2.5 backdrop-blur-xl md:hidden">
                    <div className="flex items-center gap-3">
                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold">{formatLKR(product.price)}</p>
                            {pct > 0 && product.compare_at_price && (
                                <p className="text-xs text-red-600 font-bold">Save {pct}% today</p>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => addToCart(false)}
                            className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-brand-700 py-3 text-sm font-extrabold text-white active:scale-[0.98]"
                        >
                            Add to Cart
                        </button>
                        <button
                            type="button"
                            onClick={() => addToCart(true)}
                            className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-amber-400 py-3 text-sm font-extrabold text-amber-950 active:scale-[0.98]"
                        >
                            Buy Now
                        </button>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
