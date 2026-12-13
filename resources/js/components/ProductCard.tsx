import { Link, router } from '@inertiajs/react';
import { useState } from 'react';

import { formatLKR } from '../lib/money';
import type { Product, RatingSummary } from '../types';
import Stars from './Stars';

interface Props {
    product: Product;
    rating?: RatingSummary | null;
    inWishlist?: boolean;
    isLoggedIn?: boolean;
}

export function discountPercent(product: Product): number {
    if (!product.compare_at_price) return 0;
    const price = Number(product.price);
    const compare = Number(product.compare_at_price);
    if (compare <= 0 || compare <= price) return 0;
    return Math.round(((compare - price) / compare) * 100);
}

export default function ProductCard({ product, rating, inWishlist = false, isLoggedIn = false }: Props) {
    const [added, setAdded] = useState(false);
    const [heartBeat, setHeartBeat] = useState(false);
    const pct = discountPercent(product);
    const outOfStock = product.stock <= 0;

    const addToCart = () => {
        router.post(
            '/cart/items',
            { product_id: product.id, quantity: 1 },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setAdded(true);
                    window.dispatchEvent(new CustomEvent('kdx:toast', { detail: `${product.name} added to cart` }));
                    window.setTimeout(() => setAdded(false), 1800);
                },
            },
        );
    };

    const toggleWishlist = () => {
        if (!isLoggedIn) {
            router.visit('/login');
            return;
        }
        setHeartBeat(true);
        window.setTimeout(() => setHeartBeat(false), 420);
        router.post('/wishlist/toggle', { product_id: product.id }, { preserveScroll: true });
    };

    return (
        <article className="card-lift group relative flex flex-col overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-sm">
            <div className="relative overflow-hidden">
                <Link href={`/products/${product.slug}`} className="block">
                    {product.image_url ? (
                        <img
                            src={product.image_url}
                            alt={product.name}
                            loading="lazy"
                            className="aspect-square w-full bg-stone-100 object-cover transition duration-700 group-hover:scale-110"
                        />
                    ) : (
                        <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-stone-100 to-brand-50 text-6xl transition duration-700 group-hover:scale-110">
                            📦
                        </div>
                    )}
                </Link>

                {pct > 0 && (
                    <span className="absolute top-3 left-3 rounded-full bg-gradient-to-r from-red-600 to-rose-500 px-2.5 py-1 text-xs font-extrabold text-white shadow-lg">
                        −{pct}%
                    </span>
                )}
                {product.is_featured && (
                    <span className="absolute bottom-3 left-3 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-amber-950 shadow">
                        Featured
                    </span>
                )}

                <button
                    type="button"
                    aria-label="Save to wishlist"
                    title={isLoggedIn ? 'Save to wishlist' : 'Login to save to wishlist'}
                    onClick={toggleWishlist}
                    className={`absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-lg shadow-md backdrop-blur transition hover:scale-110 ${inWishlist ? 'text-red-600' : 'text-zinc-400'} ${
                        heartBeat ? 'animate-heart-beat' : ''
                    }`}
                >
                    {inWishlist ? '♥' : '♡'}
                </button>

                {!outOfStock && (
                    <button
                        type="button"
                        onClick={addToCart}
                        className="btn-shine absolute inset-x-3 bottom-3 flex min-h-11 translate-y-14 items-center justify-center rounded-2xl bg-brand-700/95 py-3 text-sm font-bold text-white opacity-0 shadow-xl backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-brand-800 focus:translate-y-0 focus:opacity-100"
                    >
                        {added ? '✓ Added to cart' : 'Add to Cart'}
                    </button>
                )}
            </div>

            <div className="flex flex-1 flex-col p-3 sm:p-4">
                {product.category?.name && (
                    <p className="text-[11px] font-bold tracking-widest text-brand-700 uppercase">
                        {product.category.name}
                    </p>
                )}
                <Link
                    href={`/products/${product.slug}`}
                    className="mt-1 line-clamp-2 font-semibold transition hover:text-brand-700"
                >
                    {product.name}
                </Link>

                {rating && rating.count > 0 ? (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
                        <Stars rating={rating.average} size="text-xs" />
                        <strong className="text-zinc-700">{rating.average.toFixed(1)}</strong>({rating.count})
                    </p>
                ) : (
                    <p className="mt-1 text-xs text-zinc-400">No reviews yet</p>
                )}

                <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-brand-900">{formatLKR(product.price)}</span>
                    {product.compare_at_price && (
                        <span className="text-sm text-zinc-400 line-through">
                            {formatLKR(product.compare_at_price)}
                        </span>
                    )}
                </div>

                {outOfStock ? (
                    <p className="mt-1 text-xs font-semibold text-red-600">Out of stock</p>
                ) : product.stock <= 5 ? (
                    <div className="mt-1.5">
                        <p className="text-xs font-bold text-red-600">Only {product.stock} left in stock</p>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-red-100">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-500"
                                style={{ width: `${Math.max(12, product.stock * 18)}%` }}
                            />
                        </div>
                    </div>
                ) : (
                    <p className="mt-1 text-xs text-zinc-500">In stock · ships islandwide</p>
                )}

                <div className="mt-auto flex items-center justify-between pt-3">
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800">
                        COD available
                    </span>
                    <button
                        type="button"
                        onClick={addToCart}
                        disabled={outOfStock}
                        className={`flex min-h-11 items-center rounded-full px-4 py-2.5 text-xs font-bold transition active:scale-95 ${
                            added
                                ? 'bg-amber-400 text-amber-950'
                                : 'bg-brand-700 text-white hover:bg-brand-800 disabled:bg-zinc-300'
                        }`}
                    >
                        {outOfStock ? 'Sold out' : added ? '✓ Added' : '+ Add'}
                    </button>
                </div>
            </div>
        </article>
    );
}
