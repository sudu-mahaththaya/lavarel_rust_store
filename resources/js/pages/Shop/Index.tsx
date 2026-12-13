import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import ProductCard, { discountPercent } from '../../components/ProductCard';
import AppLayout from '../../layouts/AppLayout';
import { formatLKR } from '../../lib/money';
import type { Category, Paginator, Product, RatingSummary, SharedProps } from '../../types';

interface Props {
    products: Paginator<Product>;
    ratings: RatingSummary[];
    deals: Product[];
    deal_ratings: RatingSummary[];
    featured: Product[];
    featured_ratings: RatingSummary[];
    categories: Category[];
    search?: string | null;
    category?: number | null;
    sort?: string | null;
    min_price?: string | null;
    max_price?: string | null;
    in_stock?: boolean | null;
    on_sale?: boolean | null;
    wishlist_ids?: number[];
}

export default function Index({
    products,
    ratings,
    deals,
    deal_ratings,
    featured,
    featured_ratings,
    categories,
    search,
    category,
    sort,
    min_price,
    max_price,
    in_stock,
    on_sale,
    wishlist_ids = [],
}: Props) {
    const page = usePage();
    const shared = page.props as unknown as SharedProps;
    const isLoggedIn = Boolean(shared.auth);
    const shop = shared.shop;

    const ratingOf = (list: RatingSummary[], productId: number) => list.find((r) => r.product_id === productId) ?? null;

    const hasFilters = Boolean(search || category || sort || min_price || max_price || in_stock || on_sale);
    const isDefaultView = !hasFilters;

    const buildUrl = (overrides: Record<string, string | number | undefined>) => {
        const params = new URLSearchParams();
        const merged: Record<string, string> = {
            ...(search ? { search } : {}),
            ...(category ? { category: String(category) } : {}),
            ...(sort ? { sort } : {}),
            ...(min_price ? { min_price } : {}),
            ...(max_price ? { max_price } : {}),
            ...(in_stock ? { in_stock: 'true' } : {}),
            ...(on_sale ? { on_sale: 'true' } : {}),
        };
        for (const [key, value] of Object.entries(overrides)) {
            if (value === undefined || value === '') delete merged[key];
            else merged[key] = String(value);
        }
        for (const [key, value] of Object.entries(merged)) params.set(key, value);
        const qs = params.toString();
        return qs ? `/?${qs}` : '/';
    };

    const goCategory = (id: number | undefined) => {
        router.get(buildUrl({ category: id, page: undefined }), {}, { preserveScroll: true });
    };

    const [minInput, setMinInput] = useState(min_price ?? '');
    const [maxInput, setMaxInput] = useState(max_price ?? '');

    const applyPrice = () => {
        router.get(
            buildUrl({
                min_price: minInput || undefined,
                max_price: maxInput || undefined,
                page: undefined,
            }),
            {},
            { preserveScroll: true },
        );
    };

    const activeChips: { label: string; clear: Record<string, string | number | undefined> }[] = [];
    if (search) activeChips.push({ label: `Search: “${search}”`, clear: { search: undefined } });
    if (category) {
        const name = categories.find((c) => c.id === category)?.name ?? 'Category';
        activeChips.push({ label: name, clear: { category: undefined } });
    }
    if (min_price || max_price)
        activeChips.push({
            label: `${min_price ? formatLKR(min_price) : 'Rs 0'} – ${max_price ? formatLKR(max_price) : 'Any'}`,
            clear: { min_price: undefined, max_price: undefined },
        });
    if (in_stock) activeChips.push({ label: 'In stock', clear: { in_stock: undefined } });
    if (on_sale) activeChips.push({ label: 'On sale', clear: { on_sale: undefined } });
    if (sort)
        activeChips.push({
            label: { price_asc: 'Price ↑', price_desc: 'Price ↓', name: 'Name A–Z', rating: 'Top rated' }[sort] ?? sort,
            clear: { sort: undefined },
        });

    const heroProduct = featured[0] ?? deals[0] ?? products.data[0];
    const lowestDeal = useMemo(
        () =>
            deals.reduce<number | null>((min, p) => {
                const pct = discountPercent(p);
                return pct > 0 && (min === null || pct > min) ? pct : min;
            }, null),
        [deals],
    );

    return (
        <AppLayout>
            <Head title="Shop — KDXStore Sri Lanka" />

            {/* Hero */}
            <section className="animate-fade-up overflow-hidden rounded-[2rem] bg-brand-950 text-white shadow-xl">
                <div className="grid lg:grid-cols-[1.5fr_1fr]">
                    <div className="px-6 py-10 sm:px-10 sm:py-14">
                        <p className="text-xs font-bold tracking-[0.25em] text-brand-300 uppercase">
                            KDX Store · Online shopping, Sri Lanka
                        </p>
                        <h1 className="mt-4 max-w-xl font-extrabold text-4xl leading-[1.12] tracking-tight sm:text-5xl">
                            Everyday essentials, delivered to your door — pay when it arrives.
                        </h1>
                        <p className="mt-4 max-w-xl leading-relaxed text-brand-100/85">
                            Order online in about a minute. We confirm every order by phone, then deliver islandwide in
                            2–4 working days. Pay cash to the courier, or transfer to our bank account and upload your
                            receipt.
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <a
                                href="#shop-grid"
                                className="rounded-full bg-white px-6 py-3 font-bold text-brand-950 shadow-lg transition hover:bg-brand-50 active:scale-[0.98]"
                            >
                                Browse products
                            </a>
                            <Link
                                href="/about"
                                className="rounded-full border border-white/30 px-6 py-3 font-semibold transition hover:bg-white/10 active:scale-[0.98]"
                            >
                                About our store
                            </Link>
                        </div>
                        <dl className="mt-9 flex flex-wrap gap-x-9 gap-y-3 border-t border-white/15 pt-6 text-sm">
                            {[
                                ['25 districts', 'islandwide delivery'],
                                ['Rs 300+', 'delivery by zone'],
                                ['Free over Rs 5,000', 'on every order'],
                                ['COD', 'cash on delivery'],
                            ].map(([value, label]) => (
                                <div key={label}>
                                    <dt className="font-serif text-lg font-semibold">{value}</dt>
                                    <dd className="text-brand-200/75">{label}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>

                    <div className="border-t border-white/10 bg-white/[0.06] px-6 py-10 sm:px-8 lg:border-t-0 lg:border-l">
                        <p className="text-xs font-bold tracking-[0.22em] text-brand-200/80 uppercase">
                            How ordering works
                        </p>
                        <ol className="mt-4 space-y-3.5 text-sm">
                            {[
                                ['1', 'Order online', 'Add items to cart and checkout — no account needed.'],
                                ['2', 'We call to confirm', 'Quick phone confirmation, then we dispatch.'],
                                ['3', 'Pay on delivery', 'Cash to the courier, or bank transfer with receipt.'],
                            ].map(([step, title, body]) => (
                                <li key={step} className="flex gap-3">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-500 text-sm font-extrabold text-white">
                                        {step}
                                    </span>
                                    <span>
                                        <strong className="block">{title}</strong>
                                        <span className="text-brand-100/75">{body}</span>
                                    </span>
                                </li>
                            ))}
                        </ol>
                        <div className="mt-6 border-t border-white/10 pt-4 text-sm text-brand-100/85">
                            <p>
                                Support: <strong className="text-white">{shop?.phone ?? '+94 77 123 4567'}</strong>
                            </p>
                            <p className="mt-1">{shop?.hours ?? 'Mon–Sat · 9 AM–6 PM'} · Online orders, 24/7</p>
                        </div>
                        {heroProduct && (
                            <Link
                                href={`/products/${heroProduct.slug}`}
                                className="group mt-7 flex items-center gap-3 rounded-2xl bg-white p-3 text-zinc-900 shadow-lg transition hover:shadow-xl"
                            >
                                {heroProduct.image_url ? (
                                    <img
                                        src={heroProduct.image_url}
                                        alt=""
                                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                                    />
                                ) : (
                                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-2xl">
                                        📦
                                    </span>
                                )}
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-bold group-hover:text-brand-800">
                                        {heroProduct.name}
                                    </span>
                                    <span className="text-sm font-extrabold text-brand-800">
                                        {formatLKR(heroProduct.price)}
                                        {discountPercent(heroProduct) > 0 && (
                                            <span className="ml-2 rounded-full bg-brand-50 px-1.5 py-0.5 text-xs font-bold text-brand-700">
                                                Save {discountPercent(heroProduct)}%
                                            </span>
                                        )}
                                    </span>
                                </span>
                                <span className="ml-auto shrink-0 text-brand-800">→</span>
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* Trust strip */}
            <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                    ['COD', 'Cash on Delivery', 'Pay the courier when it arrives'],
                    ['BT', 'Bank Transfer', 'Upload your receipt — we verify it'],
                    ['25', 'Islandwide Delivery', 'Every district, 2–4 working days'],
                    ['Rs 0', 'Free over Rs 5,000', 'No hidden fees at checkout'],
                ].map(([icon, title, sub]) => (
                    <div
                        key={title}
                        className="card-lift flex items-center gap-3 rounded-3xl border border-stone-200/80 bg-white p-4"
                    >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-900 font-serif text-sm font-semibold text-white">
                            {icon}
                        </span>
                        <span>
                            <strong className="block text-sm">{title}</strong>
                            <span className="text-xs text-zinc-500">{sub}</span>
                        </span>
                    </div>
                ))}
            </section>

            {/* Category pills */}
            <nav className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1" aria-label="Categories">
                <button
                    type="button"
                    onClick={() => goCategory(undefined)}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition active:scale-95 ${
                        !category
                            ? 'bg-brand-700 text-white shadow-lg shadow-brand-700/25'
                            : 'bg-white text-zinc-700 ring-1 ring-stone-200 hover:ring-brand-400'
                    }`}
                >
                    🏠 All
                </button>
                {categories.map((c) => (
                    <button
                        key={c.id}
                        type="button"
                        onClick={() => goCategory(c.id)}
                        className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition active:scale-95 ${
                            category === c.id
                                ? 'bg-brand-700 text-white shadow-lg shadow-brand-700/25'
                                : 'bg-white text-zinc-700 ring-1 ring-stone-200 hover:ring-brand-400'
                        }`}
                    >
                        {c.name}
                    </button>
                ))}
            </nav>

            {/* Deals rail */}
            {isDefaultView && deals.length > 0 && (
                <section className="mt-10">
                    <div className="flex flex-wrap items-end justify-between gap-2">
                        <div>
                            <h2 className="font-serif text-3xl font-semibold">
                                Offers chosen by our team{' '}
                                {lowestDeal && (
                                    <span className="align-middle text-sm font-bold text-brand-800">
                                        save up to {lowestDeal}%
                                    </span>
                                )}
                            </h2>
                            <p className="text-sm text-zinc-500">
                                Selected by our team — only products we flag as offers appear here.
                            </p>
                        </div>
                        <Link
                            href="/?on_sale=true"
                            className="text-sm font-bold text-brand-800 underline decoration-brand-300 underline-offset-4 hover:text-brand-900"
                        >
                            View all offers →
                        </Link>
                    </div>
                    <div className="no-scrollbar -mx-4 mt-4 flex gap-4 overflow-x-auto px-4 pb-2">
                        {deals.map((product) => (
                            <div key={product.id} className="w-64 shrink-0 sm:w-72">
                                <ProductCard
                                    product={product}
                                    rating={ratingOf(deal_ratings, product.id)}
                                    inWishlist={wishlist_ids.includes(product.id)}
                                    isLoggedIn={isLoggedIn}
                                />
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Featured rail */}
            {isDefaultView && featured.length > 0 && (
                <section className="mt-10">
                    <h2 className="font-serif text-3xl font-semibold">Featured products</h2>
                    <p className="text-sm text-zinc-500">Hand-picked by the KDX team for Sri Lankan homes.</p>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        {featured.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                rating={ratingOf(featured_ratings, product.id)}
                                inWishlist={wishlist_ids.includes(product.id)}
                                isLoggedIn={isLoggedIn}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* Main shop grid */}
            <section id="shop-grid" className="mt-12 scroll-mt-32">
                <div className="flex flex-wrap items-end justify-between gap-2">
                    <h2 className="font-serif text-3xl font-semibold">
                        {search ? `Results for “${search}”` : on_sale ? 'Offers' : 'Shop all products'}
                    </h2>
                    <p className="text-sm text-zinc-500">
                        {products.total} product{products.total === 1 ? '' : 's'}
                        {products.last_page > 1 && ` · page ${products.current_page} of ${products.last_page}`}
                    </p>
                </div>

                {/* Filter bar */}
                <div className="sticky top-[6.9rem] z-30 mt-4 rounded-3xl border border-stone-200/80 bg-white/90 p-3 shadow-sm backdrop-blur-xl md:top-20">
                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={sort ?? ''}
                            onChange={(e) =>
                                router.get(
                                    buildUrl({ sort: e.target.value || undefined, page: undefined }),
                                    {},
                                    { preserveScroll: true },
                                )
                            }
                            className="rounded-full border border-stone-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-brand-500"
                            aria-label="Sort by"
                        >
                            <option value="">Sort: Newest</option>
                            <option value="price_asc">Price: Low → High</option>
                            <option value="price_desc">Price: High → Low</option>
                            <option value="name">Name A–Z</option>
                            <option value="rating">★ Top rated</option>
                        </select>

                        <div className="flex items-center gap-1.5">
                            <input
                                value={minInput}
                                onChange={(e) => setMinInput(e.target.value)}
                                inputMode="numeric"
                                placeholder="Min Rs"
                                aria-label="Minimum price"
                                className="w-24 rounded-full border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
                            />
                            <span className="text-zinc-400">–</span>
                            <input
                                value={maxInput}
                                onChange={(e) => setMaxInput(e.target.value)}
                                inputMode="numeric"
                                placeholder="Max Rs"
                                aria-label="Maximum price"
                                className="w-24 rounded-full border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
                                onKeyDown={(e) => e.key === 'Enter' && applyPrice()}
                            />
                            <button
                                type="button"
                                onClick={applyPrice}
                                className="rounded-full bg-brand-700 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-brand-800 active:scale-95"
                            >
                                Go
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                router.get(
                                    buildUrl({ in_stock: in_stock ? undefined : 'true', page: undefined }),
                                    {},
                                    { preserveScroll: true },
                                )
                            }
                            className={`rounded-full px-3.5 py-2 text-sm font-bold transition active:scale-95 ${
                                in_stock ? 'bg-brand-700 text-white' : 'bg-stone-100 hover:bg-brand-50'
                            }`}
                        >
                            ✓ In stock
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                router.get(
                                    buildUrl({ on_sale: on_sale ? undefined : 'true', page: undefined }),
                                    {},
                                    { preserveScroll: true },
                                )
                            }
                            className={`rounded-full px-3.5 py-2 text-sm font-bold transition active:scale-95 ${
                                on_sale ? 'bg-red-600 text-white' : 'bg-stone-100 hover:bg-red-50'
                            }`}
                        >
                            On sale only
                        </button>

                        {hasFilters && (
                            <Link
                                href="/"
                                className="ml-auto rounded-full px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                            >
                                Clear all ✕
                            </Link>
                        )}
                    </div>

                    {activeChips.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {activeChips.map((chip) => (
                                <button
                                    key={chip.label}
                                    type="button"
                                    onClick={() =>
                                        router.get(
                                            buildUrl({ ...chip.clear, page: undefined }),
                                            {},
                                            { preserveScroll: true },
                                        )
                                    }
                                    className="animate-pop rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-800 transition hover:bg-brand-100"
                                >
                                    {chip.label} ✕
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {products.data.length === 0 ? (
                    <div className="animate-fade-up mt-8 rounded-[2rem] border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
                        <p className="text-5xl">🔍</p>
                        <p className="mt-3 text-lg font-bold">No products match those filters</p>
                        <p className="mt-1 text-zinc-500">Try a wider price range or clear your filters.</p>
                        <Link
                            href="/"
                            className="mt-4 inline-block rounded-full bg-brand-700 px-5 py-2.5 font-bold text-white hover:bg-brand-800"
                        >
                            Browse everything
                        </Link>
                    </div>
                ) : (
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                        {products.data.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                rating={ratingOf(ratings, product.id)}
                                inWishlist={wishlist_ids.includes(product.id)}
                                isLoggedIn={isLoggedIn}
                            />
                        ))}
                    </div>
                )}

                {products.last_page > 1 && (
                    <div className="mt-10 flex items-center justify-center gap-2 text-sm font-medium">
                        {products.current_page > 1 ? (
                            <Link
                                href={buildUrl({ page: products.current_page - 1 })}
                                className="rounded-full border border-stone-300 bg-white px-4 py-2 transition hover:border-brand-600 active:scale-95"
                            >
                                ← Previous
                            </Link>
                        ) : (
                            <span className="rounded-full border border-stone-200 px-4 py-2 text-zinc-300">
                                ← Previous
                            </span>
                        )}
                        {Array.from({ length: products.last_page }, (_, i) => i + 1)
                            .filter(
                                (n) => n === 1 || n === products.last_page || Math.abs(n - products.current_page) <= 2,
                            )
                            .reduce<(number | '…')[]>((acc, n, i, arr) => {
                                if (i > 0 && n - (arr[i - 1] as number) > 1) acc.push('…');
                                acc.push(n);
                                return acc;
                            }, [])
                            .map((n, i) =>
                                n === '…' ? (
                                    <span key={`gap-${i}`} className="px-1 text-zinc-400">
                                        …
                                    </span>
                                ) : n === products.current_page ? (
                                    <span
                                        key={n}
                                        className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 font-bold text-white"
                                    >
                                        {n}
                                    </span>
                                ) : (
                                    <Link
                                        key={n}
                                        href={buildUrl({ page: n })}
                                        className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white transition hover:border-brand-600 active:scale-95"
                                    >
                                        {n}
                                    </Link>
                                ),
                            )}
                        {products.current_page < products.last_page ? (
                            <Link
                                href={buildUrl({ page: products.current_page + 1 })}
                                className="rounded-full border border-stone-300 bg-white px-4 py-2 transition hover:border-brand-600 active:scale-95"
                            >
                                Next →
                            </Link>
                        ) : (
                            <span className="rounded-full border border-stone-200 px-4 py-2 text-zinc-300">Next →</span>
                        )}
                    </div>
                )}
            </section>

            {/* Our promise */}
            <section className="mt-10 rounded-[2rem] border border-stone-200 bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="max-w-xl">
                        <h2 className="font-serif text-2xl font-semibold">Our promise, in writing</h2>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                            No advance payment is ever requested for Cash on Delivery orders. Delivery fees are shown
                            before you confirm. If an item arrives damaged or wrong, contact us within 7 days and we
                            will exchange it.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/policies"
                            className="rounded-full bg-brand-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-800"
                        >
                            Read our policies
                        </Link>
                        <Link
                            href="/contact"
                            className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-bold transition hover:border-brand-700"
                        >
                            Contact the store
                        </Link>
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section className="mt-16 grid gap-4 rounded-[2rem] bg-gradient-to-br from-brand-950 to-brand-800 p-6 text-white sm:grid-cols-3 sm:p-8">
                {[
                    [
                        '1',
                        'Place your order',
                        'Add items to cart and checkout with just your name, phone and address. No account needed.',
                    ],
                    ['2', 'We call to confirm', 'Our team confirms your order by phone, then packs it carefully.'],
                    [
                        '3',
                        'Pay at your door',
                        'The courier delivers in 2–4 days. Pay cash — or transfer to our bank and upload the receipt.',
                    ],
                ].map(([step, title, body]) => (
                    <div key={step} className="rounded-3xl bg-white/10 p-5 backdrop-blur">
                        <p className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-lg font-black text-amber-950">
                            {step}
                        </p>
                        <h3 className="mt-3 font-extrabold">{title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-brand-100/90">{body}</p>
                    </div>
                ))}
            </section>
        </AppLayout>
    );
}
