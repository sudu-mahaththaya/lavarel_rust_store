import { Head, Link, router, useForm } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import { formatLKR } from '../../lib/money';
import type { BankDetails, Order } from '../../types';
import { fulfillmentLabel, fulfillmentSteps, paymentStatusLabel } from '../../types';

interface Props {
    order: Order;
    bank: BankDetails;
    can_upload_receipt: boolean;
    token?: string | null;
}

export default function Show({ order, bank, can_upload_receipt, token }: Props) {
    const isBank = order.payment_method === 'bank_transfer';
    const receiptForm = useForm({
        token: token ?? '',
        bank_reference: order.bank_reference ?? '',
        receipt: null as File | null,
    });

    const stepIndex = fulfillmentSteps.indexOf(order.fulfillment_status as (typeof fulfillmentSteps)[number]);
    const isCancelled = order.fulfillment_status === 'cancelled' || order.fulfillment_status === 'returned';

    return (
        <AppLayout>
            <Head title={`Order ${order.order_number} — KDXStore`} />
            <Link href="/" className="text-sm font-medium text-brand-700 hover:underline">
                ← Continue shopping
            </Link>

            <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-extrabold">Order {order.order_number}</h1>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() =>
                                router.post(`/orders/${order.order_number}/reorder${token ? `?token=${token}` : ''}`)
                            }
                            className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-bold text-white hover:bg-brand-800"
                        >
                            ↻ Reorder Items
                        </button>
                        <Link
                            href={`/orders/${order.order_number}/invoice${token ? `?token=${token}` : ''}`}
                            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold hover:border-brand-600"
                        >
                            🧾 Invoice / Print
                        </Link>
                    </div>
                    <p className="mt-1 text-sm text-zinc-500">
                        Placed {order.created_at ? new Date(order.created_at).toLocaleString('en-LK') : ''} &middot;{' '}
                        {order.customer_name} &middot; {order.phone}
                    </p>
                </div>
                <span className="rounded-full bg-brand-100 px-3 py-1.5 text-sm font-bold text-brand-900">
                    {fulfillmentLabel[order.fulfillment_status] ?? order.fulfillment_status}
                </span>
            </div>

            {!isCancelled && (
                <ol className="mt-6 flex flex-wrap gap-2">
                    {fulfillmentSteps.map((step, index) => (
                        <li
                            key={step}
                            className={`rounded-full px-3 py-1.5 text-xs font-bold sm:text-sm ${
                                index <= stepIndex
                                    ? 'bg-brand-700 text-white'
                                    : 'bg-white text-zinc-400 ring-1 ring-stone-200'
                            }`}
                        >
                            {index + 1}. {fulfillmentLabel[step]}
                        </li>
                    ))}
                </ol>
            )}

            {order.tracking_number && (
                <div className="mt-4 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm">
                    <p className="font-bold text-brand-900">Courier Tracking</p>
                    <p className="mt-1 text-brand-900">
                        {order.courier_name ?? 'Courier'} &middot; Tracking No: <strong>{order.tracking_number}</strong>
                    </p>
                </div>
            )}

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="space-y-6">
                    <section className="rounded-2xl border border-stone-200 bg-white p-5">
                        <h2 className="font-extrabold">Items</h2>
                        <ul className="mt-3 divide-y divide-stone-100 text-sm">
                            {(order.items ?? []).map((item) => (
                                <li key={item.id} className="flex justify-between gap-3 py-2.5">
                                    <span>
                                        {item.product_name}{' '}
                                        <span className="text-zinc-400">
                                            × {item.quantity} — {item.sku}
                                        </span>
                                    </span>
                                    <strong>{formatLKR(item.line_total)}</strong>
                                </li>
                            ))}
                        </ul>
                        <dl className="mt-3 space-y-1 border-t border-stone-100 pt-3 text-sm">
                            <div className="flex justify-between">
                                <dt>Subtotal</dt>
                                <dd>{formatLKR(order.subtotal)}</dd>
                            </div>
                            {Number(order.discount ?? 0) > 0 && (
                                <div className="flex justify-between text-brand-700">
                                    <dt>Discount{order.coupon_code ? ` (${order.coupon_code})` : ''}</dt>
                                    <dd>−{formatLKR(order.discount)}</dd>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <dt>Delivery</dt>
                                <dd>{formatLKR(order.delivery_fee)}</dd>
                            </div>
                            <div className="flex justify-between text-base font-extrabold">
                                <dt>Total</dt>
                                <dd>{formatLKR(order.total)}</dd>
                            </div>
                        </dl>
                    </section>

                    <section className="rounded-2xl border border-stone-200 bg-white p-5 text-sm">
                        <h2 className="font-extrabold">Delivery To</h2>
                        <p className="mt-2">
                            <strong>{order.customer_name}</strong> — {order.phone}
                            {order.secondary_phone && ` / ${order.secondary_phone}`}
                        </p>
                        <p className="mt-1 text-zinc-600">
                            {order.address_line}, {order.city}, {order.district}
                            {order.postal_code && ` — ${order.postal_code}`}
                        </p>
                        {order.notes && <p className="mt-1 text-zinc-600">Note: {order.notes}</p>}
                    </section>
                </div>

                <aside className="space-y-4">
                    <section className="rounded-2xl border-2 border-brand-600 bg-brand-50 p-5">
                        <h2 className="font-extrabold">
                            {isBank ? '🏦 Bank Transfer Payment' : '💵 Cash on Delivery'}
                        </h2>
                        <p className="mt-1 text-sm font-medium">
                            Status: {paymentStatusLabel[order.payment_status] ?? order.payment_status}
                        </p>
                        {isBank ? (
                            <div className="mt-3 text-sm">
                                <p>
                                    Amount to transfer: <strong className="text-base">{formatLKR(order.total)}</strong>
                                </p>
                                <dl className="mt-2 space-y-1">
                                    <div className="flex justify-between">
                                        <dt className="text-zinc-500">Bank</dt>
                                        <dd className="font-semibold">{bank.bank_name}</dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-zinc-500">Branch</dt>
                                        <dd className="font-semibold">{bank.bank_branch}</dd>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        <dt className="text-zinc-500">Account Name</dt>
                                        <dd className="text-right font-semibold">{bank.bank_account_name}</dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-zinc-500">Account No</dt>
                                        <dd className="font-semibold">{bank.bank_account_number}</dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-zinc-500">Use as reference</dt>
                                        <dd className="font-semibold">{order.order_number}</dd>
                                    </div>
                                </dl>
                                {order.receipt_original_name && (
                                    <p className="mt-2 text-zinc-600">
                                        Receipt uploaded: {order.receipt_original_name}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <p className="mt-2 text-sm">
                                Please keep <strong className="text-base">{formatLKR(order.total)}</strong> ready in
                                cash. Pay the courier when your parcel arrives.
                            </p>
                        )}
                    </section>

                    {can_upload_receipt && (
                        <form
                            className="rounded-2xl border border-stone-200 bg-white p-5"
                            onSubmit={(e) => {
                                e.preventDefault();
                                receiptForm.post(`/orders/${order.order_number}/receipt`, {
                                    forceFormData: true,
                                });
                            }}
                        >
                            <h2 className="font-extrabold">Upload Bank Receipt</h2>
                            <p className="mt-1 text-sm text-zinc-600">
                                Upload your transfer screenshot or deposit slip (JPG, PNG, PDF or WebP, max 5MB). We
                                verify it manually — usually within a few hours.
                            </p>
                            <label className="mt-3 block text-sm font-medium">
                                Bank Reference / Transaction ID
                                <input
                                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
                                    value={receiptForm.data.bank_reference}
                                    onChange={(e) => receiptForm.setData('bank_reference', e.target.value)}
                                    placeholder="Optional"
                                />
                            </label>
                            <label className="mt-3 block text-sm font-medium">
                                Receipt File *
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.pdf,.webp,image/*,application/pdf"
                                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
                                    onChange={(e) => receiptForm.setData('receipt', e.target.files?.[0] ?? null)}
                                />
                                {receiptForm.data.receipt && (
                                    <span className="mt-1 block text-zinc-600">{receiptForm.data.receipt.name}</span>
                                )}
                                {receiptForm.errors.receipt && (
                                    <span className="text-red-600">{receiptForm.errors.receipt}</span>
                                )}
                            </label>
                            <button
                                type="submit"
                                disabled={receiptForm.processing || !receiptForm.data.receipt}
                                className="mt-4 w-full rounded-xl bg-brand-700 px-4 py-3 font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                            >
                                {receiptForm.processing ? 'Uploading…' : 'Upload Receipt'}
                            </button>
                        </form>
                    )}

                    <p className="rounded-2xl bg-white p-4 text-xs text-zinc-500 ring-1 ring-stone-200">
                        Bookmark this page or use <strong>Track Order</strong> with your order number{' '}
                        <strong>{order.order_number}</strong> and phone {order.phone} to check your delivery anytime.
                    </p>
                </aside>
            </div>
        </AppLayout>
    );
}
