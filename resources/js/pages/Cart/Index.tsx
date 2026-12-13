import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '../../layouts/AppLayout';
import { formatLKR } from '../../lib/money';
import type { AppliedCoupon, CartLine } from '../../types';

interface Props {
    lines: CartLine[];
    subtotal: string;
    coupon?: AppliedCoupon | null;
}

function CartLineRow({ line }: { line: CartLine }) {
    const [quantity, setQuantity] = useState(line.quantity);
    const update = useForm({ product_id: line.product_id, quantity: line.quantity });
    const remove = useForm({ product_id: line.product_id });

    return (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4">
            {line.image_url ? (
                <img src={line.image_url} alt={line.name} className="h-20 w-20 rounded-xl object-cover" />
            ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-stone-100 text-3xl">📦</div>
            )}
            <div className="min-w-40 flex-1">
                <p className="font-semibold">{line.name}</p>
                <p className="text-sm text-zinc-500">
                    {line.sku} &middot; {formatLKR(line.unit_price)} each
                </p>
                {update.errors.quantity && <p className="text-sm text-red-600">{update.errors.quantity}</p>}
            </div>
            <div className="flex items-center gap-2">
                <input
                    type="number"
                    min={0}
                    max={line.stock}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-16 rounded-lg border border-stone-300 px-2 py-1.5"
                    aria-label="Quantity"
                />
                <button
                    type="button"
                    disabled={update.processing}
                    onClick={() => {
                        update.transform(() => ({ product_id: line.product_id, quantity }));
                        update.post('/cart/items/update');
                    }}
                    className="rounded-lg border border-brand-700 px-3 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                >
                    Update
                </button>
                <button
                    type="button"
                    disabled={remove.processing}
                    onClick={() => remove.post('/cart/items/remove')}
                    className="text-sm font-medium text-red-600 hover:underline"
                >
                    Remove
                </button>
            </div>
            <p className="w-28 text-right font-extrabold">{formatLKR(line.line_total)}</p>
        </div>
    );
}

export default function Index({ lines, subtotal, coupon }: Props) {
    const couponForm = useForm({ code: '' });
    const removeCoupon = useForm({});
    const [copied, setCopied] = useState<string | null>(null);
    const subtotalNum = Number(subtotal);
    const discountNum = coupon ? Number(coupon.discount) : 0;
    const effective = Math.max(0, subtotalNum - discountNum);
    const FREE_THRESHOLD = 5000;
    const progress = Math.min(100, Math.round((effective / FREE_THRESHOLD) * 100));

    const copyCode = async (code: string) => {
        couponForm.setData('code', code);
        try {
            await navigator.clipboard.writeText(code);
        } catch {
            // clipboard unavailable - code still fills the input
        }
        setCopied(code);
        window.setTimeout(() => setCopied(null), 1600);
    };
    return (
        <AppLayout>
            <Head title="Your Cart — KDXStore" />
            <h1 className="text-3xl font-extrabold">
                Your Cart{' '}
                {lines.length > 0 && (
                    <span className="align-middle text-base font-bold text-zinc-500">
                        ({lines.length} item{lines.length === 1 ? '' : 's'})
                    </span>
                )}
            </h1>

            {/* Checkout steps */}
            <ol className="mt-4 flex items-center gap-2 text-sm font-semibold">
                <li className="flex items-center gap-1.5 text-brand-800">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-700 text-xs text-white">
                        1
                    </span>
                    Cart
                </li>
                <li className="h-px flex-1 bg-brand-200" />
                <li className="flex items-center gap-1.5 text-zinc-400">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-stone-200 text-xs text-zinc-600">
                        2
                    </span>
                    Delivery & Payment
                </li>
                <li className="h-px flex-1 bg-stone-200" />
                <li className="flex items-center gap-1.5 text-zinc-400">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-stone-200 text-xs text-zinc-600">
                        3
                    </span>
                    Done 🎉
                </li>
            </ol>

            {lines.length === 0 ? (
                <div className="mt-8 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
                    <p className="text-5xl">🛒</p>
                    <p className="mt-3 text-lg font-semibold">Your cart is empty</p>
                    <p className="mt-1 text-zinc-500">Add products and pay cash on delivery anywhere in Sri Lanka.</p>
                    <Link
                        href="/"
                        className="mt-5 inline-block rounded-xl bg-brand-700 px-6 py-3 font-semibold text-white hover:bg-brand-800"
                    >
                        Continue Shopping
                    </Link>
                </div>
            ) : (
                <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
                    <div className="space-y-3">
                        {lines.map((line) => (
                            <CartLineRow key={line.product_id} line={line} />
                        ))}
                    </div>
                    <aside className="h-fit rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
                        <div className="rounded-2xl bg-brand-50 p-3.5">
                            {effective >= FREE_THRESHOLD ? (
                                <p className="text-sm font-bold text-brand-800">🎉 You unlocked FREE delivery!</p>
                            ) : (
                                <p className="text-sm font-bold text-brand-900">
                                    Add {formatLKR(FREE_THRESHOLD - effective)} more for FREE delivery
                                </p>
                            )}
                            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-brand-100">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-amber-400 transition-all duration-700"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                        <h2 className="font-extrabold">Order Summary</h2>
                        <div className="mt-3 flex justify-between text-sm">
                            <span>Subtotal</span>
                            <strong>{formatLKR(subtotal)}</strong>
                        </div>
                        {coupon ? (
                            <div className="mt-3 flex items-center justify-between text-sm text-brand-800">
                                <span>
                                    Coupon <strong>{coupon.code}</strong>
                                </span>
                                <span>
                                    −{formatLKR(coupon.discount)}{' '}
                                    <button
                                        type="button"
                                        onClick={() => removeCoupon.post('/cart/coupon/remove')}
                                        className="ml-1 font-medium text-red-600 hover:underline"
                                    >
                                        Remove
                                    </button>
                                </span>
                            </div>
                        ) : (
                            <form
                                className="mt-3"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    couponForm.post('/cart/coupon');
                                }}
                            >
                                <div className="mt-1 flex flex-wrap gap-1.5">
                                    {[
                                        ['WELCOME10', '10% off'],
                                        ['LK500', 'Rs 500 off 5,000+'],
                                    ].map(([code, hint]) => (
                                        <button
                                            key={code}
                                            type="button"
                                            onClick={() => copyCode(code)}
                                            className="rounded-full border border-dashed border-brand-400 bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-800 transition hover:bg-brand-100 active:scale-95"
                                            title="Tap to copy & fill"
                                        >
                                            {copied === code ? '✓ Copied!' : `🎟 ${code} · ${hint}`}
                                        </button>
                                    ))}
                                </div>
                                <label className="mt-3 block text-sm font-medium">
                                    Coupon Code
                                    <span className="flex gap-2">
                                        <input
                                            className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 uppercase"
                                            value={couponForm.data.code}
                                            onChange={(e) => couponForm.setData('code', e.target.value)}
                                            placeholder="e.g. WELCOME10"
                                        />
                                        <button
                                            type="submit"
                                            disabled={couponForm.processing}
                                            className="mt-1 shrink-0 rounded-xl border border-brand-700 px-3 py-2 text-sm font-bold text-brand-700 hover:bg-brand-50"
                                        >
                                            Apply
                                        </button>
                                    </span>
                                </label>
                                {couponForm.errors.code && (
                                    <p className="mt-1 text-sm text-red-600">{couponForm.errors.code}</p>
                                )}
                            </form>
                        )}
                        <p className="mt-1 text-sm text-zinc-500">
                            Delivery calculated at checkout by district. Free over Rs 5,000.
                        </p>
                        <Link
                            href="/checkout"
                            className="mt-4 block rounded-xl bg-brand-700 px-4 py-3 text-center font-bold text-white hover:bg-brand-800"
                        >
                            Checkout — COD Available
                        </Link>
                        <Link
                            href="/"
                            className="mt-2 block text-center text-sm font-medium text-brand-700 hover:underline"
                        >
                            Continue shopping
                        </Link>
                    </aside>
                </div>
            )}
        </AppLayout>
    );
}
