import { Head, Link, useForm } from '@inertiajs/react';
import { useMemo } from 'react';

import AppLayout from '../../layouts/AppLayout';
import { formatLKR } from '../../lib/money';
import type { Address, AppliedCoupon, BankDetails, CartLine, DistrictFee, PaymentMethod } from '../../types';

interface Props {
    lines: CartLine[];
    subtotal: string;
    districts: DistrictFee[];
    bank: BankDetails;
    free_delivery_threshold: string;
    addresses?: Address[];
    coupon?: AppliedCoupon | null;
    customer_name?: string | null;
    customer_email?: string | null;
    phone?: string | null;
}

const inputClass =
    'mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100';

export default function Index({
    lines,
    subtotal,
    districts,
    bank,
    free_delivery_threshold,
    addresses = [],
    coupon,
    customer_name,
    customer_email,
    phone,
}: Props) {
    const form = useForm({
        customer_name: customer_name ?? '',
        customer_email: customer_email ?? '',
        phone: phone ?? '',
        secondary_phone: '',
        address_line: '',
        city: '',
        district: '',
        postal_code: '',
        notes: '',
        payment_method: 'cod' as PaymentMethod,
        bank_reference: '',
        receipt: null as File | null,
    });

    const subtotalNum = Number(subtotal);
    const discountNum = coupon ? Number(coupon.discount) : 0;
    const discountedSubtotalNum = Math.max(0, subtotalNum - discountNum);
    const freeThreshold = Number(free_delivery_threshold);
    const selectedDistrict = districts.find((d) => d.district === form.data.district);
    const deliveryFee = useMemo(() => {
        if (!selectedDistrict) return null;
        if (discountedSubtotalNum >= freeThreshold) return 0;
        return Number(selectedDistrict.fee);
    }, [selectedDistrict, discountedSubtotalNum, freeThreshold]);
    const total = deliveryFee === null ? discountedSubtotalNum : discountedSubtotalNum + deliveryFee;
    const isBank = form.data.payment_method === 'bank_transfer';

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/checkout', { forceFormData: true });
    };

    const error = (field: keyof typeof form.errors) => (form.errors as Record<string, string | undefined>)[field];

    return (
        <AppLayout>
            <Head title="Checkout — KDXStore Sri Lanka" />
            <h1 className="text-3xl font-extrabold">Checkout</h1>
            <ol className="mt-4 flex max-w-xl items-center gap-2 text-sm font-semibold">
                <li className="flex items-center gap-1.5 text-brand-800">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-700 text-xs text-white">
                        ✓
                    </span>
                    Cart
                </li>
                <li className="h-px flex-1 bg-brand-300" />
                <li className="flex items-center gap-1.5 text-brand-800">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-700 text-xs text-white">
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
            <p className="mt-1 text-zinc-600">
                No account needed. We will call your mobile to confirm before dispatch.
            </p>

            <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="space-y-6">
                    <section className="rounded-2xl border border-stone-200 bg-white p-5">
                        <h2 className="font-extrabold">Delivery Details</h2>
                        {addresses.length > 0 && (
                            <label className="mt-3 block text-sm font-medium">
                                Use a saved address
                                <select
                                    className={inputClass}
                                    defaultValue=""
                                    onChange={(e) => {
                                        const saved = addresses.find((a) => String(a.id) === e.target.value);
                                        if (!saved) return;
                                        form.setData('customer_name', saved.full_name);
                                        form.setData('phone', saved.phone);
                                        form.setData('address_line', saved.address_line);
                                        form.setData('city', saved.city);
                                        form.setData('district', saved.district);
                                        form.setData('postal_code', saved.postal_code ?? '');
                                    }}
                                >
                                    <option value="">Choose saved address…</option>
                                    {addresses.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.label} — {a.address_line}, {a.city} ({a.district})
                                            {a.is_default ? ' · Default' : ''}
                                        </option>
                                    ))}
                                </select>
                                <Link
                                    href="/account/addresses"
                                    className="mt-1 inline-block text-xs font-semibold text-brand-700"
                                >
                                    Manage saved addresses →
                                </Link>
                            </label>
                        )}
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <label className="text-sm font-medium">
                                Full Name *
                                <input
                                    className={inputClass}
                                    value={form.data.customer_name}
                                    onChange={(e) => form.setData('customer_name', e.target.value)}
                                    placeholder="e.g. Nimal Perera"
                                    required
                                />
                                {error('customer_name') && (
                                    <span className="text-red-600">{error('customer_name')}</span>
                                )}
                            </label>
                            <label className="text-sm font-medium">
                                Mobile Number * <span className="font-normal text-zinc-400">(07xxxxxxxx)</span>
                                <input
                                    className={inputClass}
                                    value={form.data.phone}
                                    onChange={(e) => form.setData('phone', e.target.value)}
                                    placeholder="0771234567"
                                    required
                                />
                                {error('phone') && <span className="text-red-600">{error('phone')}</span>}
                            </label>
                            <label className="text-sm font-medium">
                                WhatsApp / 2nd Number
                                <input
                                    className={inputClass}
                                    value={form.data.secondary_phone}
                                    onChange={(e) => form.setData('secondary_phone', e.target.value)}
                                    placeholder="Optional"
                                />
                                {error('secondary_phone') && (
                                    <span className="text-red-600">{error('secondary_phone')}</span>
                                )}
                            </label>
                            <label className="text-sm font-medium">
                                Email
                                <input
                                    type="email"
                                    className={inputClass}
                                    value={form.data.customer_email}
                                    onChange={(e) => form.setData('customer_email', e.target.value)}
                                    placeholder="Optional — for order updates"
                                />
                                {error('customer_email') && (
                                    <span className="text-red-600">{error('customer_email')}</span>
                                )}
                            </label>
                            <label className="text-sm font-medium sm:col-span-2">
                                Delivery Address *
                                <input
                                    className={inputClass}
                                    value={form.data.address_line}
                                    onChange={(e) => form.setData('address_line', e.target.value)}
                                    placeholder="House / street / area"
                                    required
                                />
                                {error('address_line') && <span className="text-red-600">{error('address_line')}</span>}
                            </label>
                            <label className="text-sm font-medium">
                                City *
                                <input
                                    className={inputClass}
                                    value={form.data.city}
                                    onChange={(e) => form.setData('city', e.target.value)}
                                    placeholder="e.g. Kandy"
                                    required
                                />
                                {error('city') && <span className="text-red-600">{error('city')}</span>}
                            </label>
                            <label className="text-sm font-medium">
                                District *
                                <select
                                    className={inputClass}
                                    value={form.data.district}
                                    onChange={(e) => form.setData('district', e.target.value)}
                                    required
                                >
                                    <option value="">Select district…</option>
                                    {districts.map((d) => (
                                        <option key={d.district} value={d.district}>
                                            {d.district} — {formatLKR(d.fee)}
                                        </option>
                                    ))}
                                </select>
                                {error('district') && <span className="text-red-600">{error('district')}</span>}
                            </label>
                            <label className="text-sm font-medium">
                                Postal Code
                                <input
                                    className={inputClass}
                                    value={form.data.postal_code}
                                    onChange={(e) => form.setData('postal_code', e.target.value)}
                                    placeholder="Optional"
                                />
                            </label>
                            <label className="text-sm font-medium">
                                Delivery Notes
                                <input
                                    className={inputClass}
                                    value={form.data.notes}
                                    onChange={(e) => form.setData('notes', e.target.value)}
                                    placeholder="Landmark, best time to deliver…"
                                />
                            </label>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-stone-200 bg-white p-5">
                        <h2 className="font-extrabold">Payment Method</h2>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <label
                                className={`cursor-pointer rounded-2xl border-2 p-4 ${
                                    !isBank ? 'border-brand-600 bg-brand-50' : 'border-stone-200'
                                }`}
                            >
                                <span className="flex items-start gap-3">
                                    <input
                                        type="radio"
                                        name="payment_method"
                                        checked={!isBank}
                                        onChange={() => form.setData('payment_method', 'cod')}
                                        className="mt-1"
                                    />
                                    <span>
                                        <span className="block font-bold">
                                            💵 Cash on Delivery{' '}
                                            <span className="rounded-full bg-brand-700 px-2 py-0.5 text-xs text-white">
                                                Recommended
                                            </span>
                                        </span>
                                        <span className="mt-1 block text-sm text-zinc-600">
                                            Pay {formatLKR(total)} in cash to the courier when your order arrives. No
                                            advance payment needed.
                                        </span>
                                    </span>
                                </span>
                            </label>

                            <label
                                className={`cursor-pointer rounded-2xl border-2 p-4 ${
                                    isBank ? 'border-brand-600 bg-brand-50' : 'border-stone-200'
                                }`}
                            >
                                <span className="flex items-start gap-3">
                                    <input
                                        type="radio"
                                        name="payment_method"
                                        checked={isBank}
                                        onChange={() => form.setData('payment_method', 'bank_transfer')}
                                        className="mt-1"
                                    />
                                    <span>
                                        <span className="block font-bold">🏦 Bank Transfer</span>
                                        <span className="mt-1 block text-sm text-zinc-600">
                                            Transfer {formatLKR(total)} to our bank account, then upload the receipt
                                            below so we can verify and dispatch faster.
                                        </span>
                                    </span>
                                </span>
                            </label>
                        </div>
                        {error('payment_method') && (
                            <p className="mt-2 text-sm text-red-600">{error('payment_method')}</p>
                        )}

                        {isBank && (
                            <div className="mt-4 space-y-4 rounded-2xl bg-stone-50 p-4">
                                <div className="text-sm">
                                    <p className="font-bold">Our Bank Details</p>
                                    <dl className="mt-2 grid gap-1 sm:grid-cols-2">
                                        <div>
                                            <dt className="text-zinc-500">Bank</dt>
                                            <dd className="font-semibold">{bank.bank_name}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-zinc-500">Branch</dt>
                                            <dd className="font-semibold">{bank.bank_branch}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-zinc-500">Account Name</dt>
                                            <dd className="font-semibold">{bank.bank_account_name}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-zinc-500">Account Number</dt>
                                            <dd className="font-semibold tracking-wide">{bank.bank_account_number}</dd>
                                        </div>
                                        <div className="sm:col-span-2">
                                            <dt className="text-zinc-500">Amount to Transfer</dt>
                                            <dd className="text-lg font-extrabold text-brand-800">
                                                {formatLKR(total)}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>

                                <label className="block text-sm font-medium">
                                    Bank Reference / Transaction ID
                                    <input
                                        className={inputClass}
                                        value={form.data.bank_reference}
                                        onChange={(e) => form.setData('bank_reference', e.target.value)}
                                        placeholder="e.g. FT2431… (optional)"
                                    />
                                </label>

                                <label className="block text-sm font-medium">
                                    Upload Bank Receipt / Screenshot{' '}
                                    <span className="font-normal text-zinc-400">
                                        (JPG, PNG, PDF or WebP, max 5MB — you can also upload later from your order
                                        page)
                                    </span>
                                    <input
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.pdf,.webp,image/jpeg,image/png,image/webp,application/pdf"
                                        className={inputClass}
                                        onChange={(e) => form.setData('receipt', e.target.files?.[0] ?? null)}
                                    />
                                    {form.data.receipt && (
                                        <span className="mt-1 block text-zinc-600">
                                            Attached: {form.data.receipt.name}
                                        </span>
                                    )}
                                    {error('receipt') && <span className="text-red-600">{error('receipt')}</span>}
                                </label>
                            </div>
                        )}
                    </section>
                </div>

                <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-5">
                    <h2 className="font-extrabold">Your Order</h2>
                    <ul className="mt-3 space-y-2 text-sm">
                        {lines.map((line) => (
                            <li key={line.product_id} className="flex justify-between gap-3">
                                <span>
                                    {line.name} <span className="text-zinc-400">× {line.quantity}</span>
                                </span>
                                <strong>{formatLKR(line.line_total)}</strong>
                            </li>
                        ))}
                    </ul>
                    <dl className="mt-4 space-y-1 border-t border-stone-100 pt-3 text-sm">
                        <div className="flex justify-between">
                            <dt>Subtotal</dt>
                            <dd>{formatLKR(subtotalNum)}</dd>
                        </div>
                        {coupon && (
                            <div className="flex justify-between text-brand-700">
                                <dt>Coupon {coupon.code}</dt>
                                <dd>−{formatLKR(discountNum)}</dd>
                            </div>
                        )}
                        <div className="flex justify-between">
                            <dt>Delivery {form.data.district && `(${form.data.district})`}</dt>
                            <dd>
                                {deliveryFee === null
                                    ? 'Select district'
                                    : deliveryFee === 0
                                      ? 'FREE'
                                      : formatLKR(deliveryFee)}
                            </dd>
                        </div>
                        <div className="flex justify-between border-t border-stone-100 pt-2 text-base font-extrabold">
                            <dt>{isBank ? 'To Transfer' : 'To Pay on Delivery'}</dt>
                            <dd>{formatLKR(total)}</dd>
                        </div>
                    </dl>
                    {discountedSubtotalNum < freeThreshold && deliveryFee !== null && deliveryFee > 0 && (
                        <p className="mt-2 text-sm text-brand-700">
                            Add {formatLKR(freeThreshold - discountedSubtotalNum)} more for FREE delivery!
                        </p>
                    )}
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="mt-4 w-full rounded-xl bg-brand-700 px-4 py-3.5 font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                    >
                        {form.processing
                            ? 'Placing Order…'
                            : isBank
                              ? `Place Order — Transfer ${formatLKR(total)}`
                              : `Place Order — Pay ${formatLKR(total)} on Delivery`}
                    </button>
                    <p className="mt-2 text-center text-xs text-zinc-500">
                        By placing this order you agree to be contacted on {form.data.phone || 'your phone'} to confirm
                        delivery.
                    </p>
                    <Link
                        href="/cart"
                        className="mt-3 block text-center text-sm font-medium text-brand-700 hover:underline"
                    >
                        ← Back to cart
                    </Link>
                </aside>
            </form>
        </AppLayout>
    );
}
