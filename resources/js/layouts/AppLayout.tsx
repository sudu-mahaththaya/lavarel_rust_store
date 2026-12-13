import { Link, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { formatLKR } from '../lib/money';
import type { SearchSuggestion, SharedProps } from '../types';

function SearchBox({ className = '' }: { className?: string }) {
    const [term, setTerm] = useState('');
    const [results, setResults] = useState<SearchSuggestion[]>([]);
    const [open, setOpen] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const onChange = (value: string) => {
        setTerm(value);
        if (timer.current) clearTimeout(timer.current);
        if (!value.trim()) {
            setResults([]);
            return;
        }
        timer.current = setTimeout(async () => {
            try {
                const res = await fetch(`/search?q=${encodeURIComponent(value.trim())}`);
                if (res.ok) {
                    setResults(await res.json());
                    setOpen(true);
                }
            } catch {
                setResults([]);
            }
        }, 220);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        setOpen(false);
        router.get('/', term.trim() ? { search: term.trim() } : {}, { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} className={`relative ${className}`}>
            <input
                value={term}
                onChange={(e) => onChange(e.target.value)}
                onFocus={() => results.length > 0 && setOpen(true)}
                onBlur={() => window.setTimeout(() => setOpen(false), 150)}
                placeholder="Search products or SKU…"
                className="w-full rounded-full border border-stone-200 bg-stone-100/80 py-2 pr-11 pl-4 text-sm transition outline-none placeholder:text-zinc-400 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
            />
            <button
                type="submit"
                aria-label="Search"
                className="absolute top-1/2 right-1 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-brand-700 text-white transition hover:bg-brand-800"
            >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m21 21-4.3-4.3" strokeLinecap="round" />
                </svg>
            </button>
            {open && results.length > 0 && (
                <div className="animate-pop absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
                    {results.map((r) => (
                        <Link
                            key={r.slug}
                            href={`/products/${r.slug}`}
                            className="flex items-center gap-3 px-3 py-2.5 transition hover:bg-brand-50"
                        >
                            {r.image_url ? (
                                <img src={r.image_url} alt="" className="h-10 w-10 rounded-lg object-cover" />
                            ) : (
                                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-stone-100">
                                    📦
                                </span>
                            )}
                            <span className="min-w-0 flex-1 truncate text-sm font-medium">{r.name}</span>
                            <span className="text-sm font-bold text-brand-800">{formatLKR(r.price)}</span>
                        </Link>
                    ))}
                </div>
            )}
        </form>
    );
}

interface Toast {
    id: number;
    message: string;
}

export default function AppLayout({ children }: { children: ReactNode }) {
    const page = usePage();
    const props = page.props as unknown as SharedProps;
    const auth = props.auth ?? null;
    const shop = props.shop;
    const flash = typeof props.status === 'string' ? props.status : null;
    const [toasts, setToasts] = useState<Toast[]>([]);
    const newsletter = useForm({ email: '' });

    useEffect(() => {
        const handler = (e: Event) => {
            const message = (e as CustomEvent<string>).detail;
            const id = Date.now() + Math.random();
            setToasts((prev) => [...prev.slice(-2), { id, message }]);
            window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
        };
        window.addEventListener('kdx:toast', handler);
        return () => window.removeEventListener('kdx:toast', handler);
    }, []);

    const navLink = 'rounded-full px-3 py-1.5 transition hover:bg-brand-50 hover:text-brand-800';

    return (
        <div className="min-h-screen bg-[#faf9f7] font-sans text-zinc-900 antialiased">
            {/* Top information bar */}
            <div className="bg-brand-950 text-brand-50">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2 text-xs sm:text-[13px]">
                    <span className="font-semibold text-white">Islandwide delivery · Cash on Delivery</span>
                    <a
                        href={`tel:${(shop?.phone ?? '+94 77 123 4567').replace(/\s/g, '')}`}
                        className="hidden font-semibold text-white hover:underline md:inline"
                    >
                        Support: {shop?.phone ?? '+94 77 123 4567'}
                    </a>
                    <span className="hidden lg:inline text-brand-200/80">{shop?.hours ?? ''}</span>
                    <span className="ml-auto flex items-center gap-4 font-medium">
                        <Link href="/about" className="hover:text-white">
                            About us
                        </Link>
                        <Link href="/contact" className="hover:text-white">
                            Contact
                        </Link>
                        <Link href="/policies" className="hover:text-white">
                            Delivery & returns
                        </Link>
                    </span>
                </div>
            </div>

            <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/85 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-5">
                    <Link href="/" className="flex shrink-0 items-center gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-900 font-serif text-xl font-semibold text-white shadow-md">
                            K
                        </span>
                        <span className="leading-none">
                            <span className="block font-serif text-[22px] font-semibold tracking-tight text-brand-950">
                                KDX Store
                            </span>
                            <span className="mt-0.5 hidden text-[10px] font-bold tracking-[0.22em] text-zinc-400 uppercase lg:block">
                                Online store · Sri Lanka
                            </span>
                        </span>
                    </Link>

                    <SearchBox className="hidden max-w-md flex-1 md:block" />

                    <nav className="ml-auto hidden items-center gap-1 text-sm font-medium lg:flex">
                        <Link href="/" className={navLink}>
                            Shop
                        </Link>
                        <Link href="/?on_sale=true" className={`${navLink} font-semibold text-brand-800`}>
                            Offers
                        </Link>
                        <Link href="/track" className={navLink}>
                            Track Order
                        </Link>
                        {auth?.is_admin && (
                            <span className="group relative">
                                <button type="button" className={`${navLink} text-purple-700`}>
                                    Admin ▾
                                </button>
                                <span className="invisible absolute top-full right-0 z-50 w-48 rounded-2xl border border-stone-200 bg-white p-2 opacity-0 shadow-2xl transition group-hover:visible group-hover:opacity-100">
                                    {[
                                        ['Dashboard', '/admin'],
                                        ['Orders', '/admin/orders'],
                                        ['Products', '/admin/products'],
                                        ['Customers', '/admin/customers'],
                                        ['Coupons', '/admin/coupons'],
                                        ['Reviews', '/admin/reviews'],
                                    ].map(([label, href]) => (
                                        <Link
                                            key={href}
                                            href={href}
                                            className="block rounded-xl px-3 py-2 hover:bg-brand-50"
                                        >
                                            {label}
                                        </Link>
                                    ))}
                                </span>
                            </span>
                        )}
                    </nav>

                    <div className="ml-auto flex items-center gap-1.5 sm:gap-2 lg:ml-0">
                        {auth && (
                            <Link
                                href="/account/wishlist"
                                title="Wishlist"
                                className="relative flex h-10 w-10 items-center justify-center rounded-full text-lg transition hover:bg-red-50"
                            >
                                ❤️
                                {props.wishlist_count > 0 && (
                                    <span className="animate-pop absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-extrabold text-white">
                                        {props.wishlist_count}
                                    </span>
                                )}
                            </Link>
                        )}
                        <Link
                            href="/cart"
                            title="Cart"
                            className="relative flex h-10 items-center gap-1.5 rounded-full px-3 font-semibold transition hover:bg-brand-50"
                        >
                            🛒<span className="hidden sm:inline">Cart</span>
                            {props.cart_count > 0 && (
                                <span className="animate-pop absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-700 px-1 text-[11px] font-extrabold text-white sm:top-0.5 sm:right-0.5">
                                    {props.cart_count}
                                </span>
                            )}
                        </Link>

                        {auth ? (
                            <span className="group relative">
                                <button
                                    type="button"
                                    className="flex items-center gap-2 rounded-full bg-brand-50 py-1 pr-3 pl-1 text-sm font-semibold transition hover:bg-brand-100"
                                >
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-teal-500 font-bold text-white">
                                        {auth.name.charAt(0).toUpperCase()}
                                    </span>
                                    <span className="hidden max-w-24 truncate sm:inline">{auth.name}</span>
                                    {props.notifications_count > 0 && (
                                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-extrabold text-white">
                                            {props.notifications_count}
                                        </span>
                                    )}
                                </button>
                                <span className="invisible absolute top-full right-0 z-50 w-52 rounded-2xl border border-stone-200 bg-white p-2 opacity-0 shadow-2xl transition group-hover:visible group-hover:opacity-100">
                                    <Link href="/account" className="block rounded-xl px-3 py-2 hover:bg-brand-50">
                                        My Dashboard
                                    </Link>
                                    <Link
                                        href="/account/orders"
                                        className="block rounded-xl px-3 py-2 hover:bg-brand-50"
                                    >
                                        My Orders
                                    </Link>
                                    <Link
                                        href="/account/notifications"
                                        className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-brand-50"
                                    >
                                        Notifications
                                        {props.notifications_count > 0 && (
                                            <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
                                                {props.notifications_count}
                                            </span>
                                        )}
                                    </Link>
                                    <Link
                                        href="/account/addresses"
                                        className="block rounded-xl px-3 py-2 hover:bg-brand-50"
                                    >
                                        Saved Addresses
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => router.post('/logout')}
                                        className="block w-full rounded-xl px-3 py-2 text-left font-medium text-red-600 hover:bg-red-50"
                                    >
                                        Logout
                                    </button>
                                </span>
                            </span>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="hidden rounded-full px-3 py-2 text-sm font-semibold hover:bg-stone-100 sm:inline-block"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-full bg-brand-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-800"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
                <div className="px-4 pb-3 md:hidden">
                    <SearchBox />
                </div>
            </header>

            {flash && (
                <div className="mx-auto mt-4 max-w-7xl px-4">
                    <div className="animate-toast-in rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-900 shadow-sm">
                        ✓ {flash}
                    </div>
                </div>
            )}

            <main className="mx-auto w-full max-w-7xl px-4 py-6 pb-24 sm:py-8 md:pb-10">{children}</main>

            <footer className="border-t border-stone-200 bg-brand-950 text-brand-100/85">
                <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <p className="flex items-center gap-2.5">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 font-serif text-lg font-semibold text-white">
                                K
                            </span>
                            <span className="font-serif text-xl font-semibold text-white">KDX Store</span>
                        </p>
                        <p className="mt-3 leading-relaxed">
                            An online-only Sri Lankan store — order here, we dispatch from our fulfilment centre, and
                            you pay cash when your parcel arrives.
                        </p>
                        <dl className="mt-4 space-y-1.5 border-t border-white/10 pt-4 text-[13px]">
                            <div className="flex gap-2">
                                <dt className="w-16 shrink-0 font-bold text-brand-200/70">Store</dt>
                                <dd>Online only — no walk-in shop</dd>
                            </div>
                            <div className="flex gap-2">
                                <dt className="w-16 shrink-0 font-bold text-brand-200/70">Phone</dt>
                                <dd>{shop?.phone ?? '+94 77 123 4567'}</dd>
                            </div>
                            <div className="flex gap-2">
                                <dt className="w-16 shrink-0 font-bold text-brand-200/70">Email</dt>
                                <dd>{shop?.email ?? 'support@kdxstore.lk'}</dd>
                            </div>
                            <div className="flex gap-2">
                                <dt className="w-16 shrink-0 font-bold text-brand-200/70">Hours</dt>
                                <dd>{shop?.hours ?? ''}</dd>
                            </div>
                            {shop?.business_reg_no && (
                                <div className="flex gap-2">
                                    <dt className="w-16 shrink-0 font-bold text-brand-200/70">Reg. No.</dt>
                                    <dd>{shop.business_reg_no}</dd>
                                </div>
                            )}
                        </dl>
                    </div>
                    <div>
                        <p className="font-serif text-base font-semibold text-white">Shop</p>
                        <ul className="mt-3 space-y-2">
                            <li>
                                <Link href="/" className="hover:text-white">
                                    All products
                                </Link>
                            </li>
                            <li>
                                <Link href="/?on_sale=true" className="hover:text-white">
                                    Offers & deals
                                </Link>
                            </li>
                            <li>
                                <Link href="/?sort=rating" className="hover:text-white">
                                    Top rated products
                                </Link>
                            </li>
                            <li>
                                <Link href="/cart" className="hover:text-white">
                                    Your cart
                                </Link>
                            </li>
                            <li>
                                <Link href="/track" className="hover:text-white">
                                    Track your order
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <p className="font-serif text-base font-semibold text-white">Company</p>
                        <ul className="mt-3 space-y-2">
                            <li>
                                <Link href="/about" className="hover:text-white">
                                    About KDX Store
                                </Link>
                            </li>
                            <li>
                                <Link href="/contact" className="hover:text-white">
                                    Contact & bank details
                                </Link>
                            </li>
                            <li>
                                <Link href="/policies" className="hover:text-white">
                                    Delivery, payment & returns
                                </Link>
                            </li>
                            <li>
                                <Link href="/account" className="hover:text-white">
                                    Customer dashboard
                                </Link>
                            </li>
                            <li>
                                <Link href="/register" className="hover:text-white">
                                    Create an account
                                </Link>
                            </li>
                        </ul>
                        <p className="mt-4 border-t border-white/10 pt-3 text-[13px] leading-relaxed">
                            We accept Cash on Delivery and bank transfer to our {shop?.bank_name ?? 'bank'} account in{' '}
                            {shop?.bank_account_name ?? 'our company name'}.
                        </p>
                    </div>
                    <div>
                        <p className="font-serif text-base font-semibold text-white">Offers by email</p>
                        <p className="mt-3 leading-relaxed">
                            Occasional product news and subscriber-only coupon codes. No spam, and you can ignore us any
                            time.
                        </p>
                        <form
                            className="mt-3 flex gap-2"
                            onSubmit={(e) => {
                                e.preventDefault();
                                newsletter.post('/newsletter', {
                                    preserveScroll: true,
                                    onSuccess: () => newsletter.reset(),
                                });
                            }}
                        >
                            <input
                                type="email"
                                required
                                value={newsletter.data.email}
                                onChange={(e) => newsletter.setData('email', e.target.value)}
                                placeholder="you@email.com"
                                className="w-full min-w-0 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-white outline-none placeholder:text-brand-100/50 focus:border-brand-300 focus:ring-4 focus:ring-brand-400/20"
                            />
                            <button
                                type="submit"
                                disabled={newsletter.processing}
                                className="shrink-0 rounded-full bg-white px-4 py-2 font-bold text-brand-950 transition hover:bg-brand-50 disabled:bg-zinc-400"
                            >
                                Join
                            </button>
                        </form>
                        {newsletter.errors.email && (
                            <p className="mt-1 text-xs text-red-300">{newsletter.errors.email}</p>
                        )}
                    </div>
                </div>
                <div className="border-t border-white/10 py-4 text-center text-xs text-brand-100/60">
                    © {new Date().getFullYear()} KDX Store (Pvt) Ltd · Online store serving Sri Lanka · All prices in
                    LKR
                </div>
            </footer>

            {/* Mobile bottom nav */}
            {/* Floating WhatsApp support — tap-to-chat is how Sri Lankan shoppers reach stores */}
            {!page.url.startsWith('/products/') && (
                <a
                    href={`https://wa.me/${(shop?.phone ?? '+94 77 123 4567').replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hi KDX Store, I have a question about a product.')}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Chat with us on WhatsApp"
                    className="fixed right-4 bottom-[5.5rem] z-40 flex min-h-11 items-center gap-2 rounded-full bg-[#1faa55] px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:bg-[#178a45] active:scale-95 md:right-6 md:bottom-6"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                        aria-hidden="true"
                    >
                        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                    </svg>
                    WhatsApp us
                </a>
            )}

            <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
                <div className="grid grid-cols-5 text-[11px] font-semibold text-zinc-600">
                    {[
                        ['⌂', 'Home', '/'],
                        ['%', 'Offers', '/?on_sale=true'],
                        ['◎', 'Track', '/track'],
                        ['▦', 'Cart', '/cart'],
                        ['◯', auth ? 'Account' : 'Login', auth ? '/account' : '/login'],
                    ].map(([icon, label, href]) => (
                        <Link
                            key={label}
                            href={href}
                            className="relative flex flex-col items-center gap-0.5 py-2 transition active:bg-brand-50"
                        >
                            <span className="text-lg">{icon}</span>
                            {label}
                            {label === 'Cart' && props.cart_count > 0 && (
                                <span className="absolute top-1 right-1/2 translate-x-4 rounded-full bg-brand-700 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                    {props.cart_count}
                                </span>
                            )}
                            {label === 'Account' && props.notifications_count > 0 && (
                                <span className="absolute top-1 right-1/2 translate-x-4 rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                    {props.notifications_count}
                                </span>
                            )}
                        </Link>
                    ))}
                </div>
            </nav>

            {/* Toasts */}
            <div className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 md:bottom-6">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className="animate-toast-in flex items-center gap-3 rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-medium text-white shadow-2xl"
                    >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500 font-bold">
                            ✓
                        </span>
                        <span className="min-w-0 truncate">{toast.message}</span>
                        <Link
                            href="/cart"
                            className="pointer-events-auto ml-auto shrink-0 font-bold text-brand-300 hover:text-brand-200"
                        >
                            View cart
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}
