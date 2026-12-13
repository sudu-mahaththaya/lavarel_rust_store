import { Head, Link, useForm } from '@inertiajs/react';

import AppLayout from '../../../layouts/AppLayout';
import { formatLKR } from '../../../lib/money';
import type { FulfillmentStatus, Order, PaymentStatus } from '../../../types';
import { fulfillmentLabel, paymentStatusLabel } from '../../../types';

interface Props {
    order: Order;
}

const inputClass = 'mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5';

const paymentOptions: { value: PaymentStatus; label: string }[] = [
    { value: 'cod_pending', label: 'COD — to collect' },
    { value: 'awaiting_receipt', label: 'Awaiting bank receipt' },
    { value: 'receipt_uploaded', label: 'Receipt uploaded — verify' },
    { value: 'paid', label: 'Paid ✓' },
    { value: 'receipt_rejected', label: 'Receipt rejected' },
];

const fulfillmentOptions: { value: FulfillmentStatus; label: string }[] = (
    Object.entries(fulfillmentLabel) as [FulfillmentStatus, string][]
).map(([value, label]) => ({ value, label }));

export default function Show({ order }: Props) {
    const form = useForm({
        payment_status: order.payment_status as PaymentStatus,
        fulfillment_status: order.fulfillment_status as FulfillmentStatus,
        courier_name: order.courier_name ?? '',
        tracking_number: order.tracking_number ?? '',
        admin_note: order.admin_note ?? '',
    });

    return (
        <AppLayout>
            <Head title={`Admin Order ${order.order_number}`} />
            <Link href="/admin/orders" className="text-sm font-medium text-brand-700">
                ← All orders
            </Link>

            <h1 className="mt-2 text-3xl font-extrabold">{order.order_number}</h1>
            <p className="mt-1 text-sm text-zinc-500">
                {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'} &middot;{' '}
                {paymentStatusLabel[order.payment_status] ?? order.payment_status} &middot;{' '}
                {fulfillmentLabel[order.fulfillment_status] ?? order.fulfillment_status}
            </p>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
                <div className="space-y-6">
                    <section className="rounded-2xl border border-stone-200 bg-white p-5 text-sm">
                        <h2 className="text-base font-extrabold">Customer &amp; Delivery</h2>
                        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                            <div>
                                <dt className="text-zinc-500">Name</dt>
                                <dd className="font-semibold">{order.customer_name}</dd>
                            </div>
                            <div>
                                <dt className="text-zinc-500">Phone</dt>
                                <dd className="font-semibold">
                                    <a href={`tel:${order.phone}`} className="text-brand-700">
                                        {order.phone}
                                    </a>
                                    {order.secondary_phone && ` / ${order.secondary_phone}`}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-zinc-500">Email</dt>
                                <dd>{order.customer_email ?? '—'}</dd>
                            </div>
                            <div>
                                <dt className="text-zinc-500">District / City</dt>
                                <dd className="font-semibold">
                                    {order.district} / {order.city}
                                </dd>
                            </div>
                            <div className="sm:col-span-2">
                                <dt className="text-zinc-500">Address</dt>
                                <dd>
                                    {order.address_line}
                                    {order.postal_code && ` — ${order.postal_code}`}
                                </dd>
                            </div>
                            {order.notes && (
                                <div className="sm:col-span-2">
                                    <dt className="text-zinc-500">Customer Note</dt>
                                    <dd>{order.notes}</dd>
                                </div>
                            )}
                        </dl>
                    </section>

                    <section className="rounded-2xl border border-stone-200 bg-white p-5">
                        <h2 className="font-extrabold">Items</h2>
                        <ul className="mt-3 divide-y divide-stone-100 text-sm">
                            {(order.items ?? []).map((item) => (
                                <li key={item.id} className="flex justify-between py-2.5">
                                    <span>
                                        {item.product_name}{' '}
                                        <span className="text-zinc-400">
                                            × {item.quantity} · {formatLKR(item.unit_price)}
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
                            <div className="flex justify-between">
                                <dt>Delivery fee</dt>
                                <dd>{formatLKR(order.delivery_fee)}</dd>
                            </div>
                            <div className="flex justify-between text-base font-extrabold">
                                <dt>{order.payment_method === 'cod' ? 'Collect (COD)' : 'Total'}</dt>
                                <dd>{formatLKR(order.total)}</dd>
                            </div>
                        </dl>
                    </section>

                    {order.payment_method === 'bank_transfer' && (
                        <section className="rounded-2xl border border-stone-200 bg-white p-5">
                            <h2 className="font-extrabold">Bank Receipt</h2>
                            {order.receipt_path ? (
                                <div className="mt-2 text-sm">
                                    <p>
                                        File: <strong>{order.receipt_original_name}</strong>
                                    </p>
                                    {order.bank_reference && (
                                        <p className="mt-1">
                                            Reference: <strong>{order.bank_reference}</strong>
                                        </p>
                                    )}
                                    <p className="mt-1 text-zinc-500">
                                        Uploaded{' '}
                                        {order.receipt_uploaded_at
                                            ? new Date(order.receipt_uploaded_at).toLocaleString('en-LK')
                                            : ''}
                                    </p>
                                    <a
                                        href={`/admin/orders/${order.id}/receipt`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-3 inline-block rounded-xl bg-brand-700 px-4 py-2.5 font-semibold text-white hover:bg-brand-800"
                                    >
                                        View Receipt
                                    </a>
                                    <p className="mt-2 text-xs text-zinc-500">
                                        Check the amount and reference against your bank statement, then set Payment
                                        Status to &ldquo;Paid ✓&rdquo; below to confirm and pack the order.
                                    </p>
                                </div>
                            ) : (
                                <p className="mt-2 text-sm text-zinc-600">
                                    No receipt uploaded yet. Ask the customer to upload it from their order page (order
                                    number + phone via Track Order).
                                </p>
                            )}
                        </section>
                    )}
                </div>

                <form
                    className="h-fit space-y-4 rounded-2xl border border-stone-200 bg-white p-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.patch(`/admin/orders/${order.id}`);
                    }}
                >
                    <h2 className="font-extrabold">Manage Order</h2>

                    <label className="block text-sm font-medium">
                        Payment Status
                        <select
                            className={inputClass}
                            value={form.data.payment_status}
                            onChange={(e) => form.setData('payment_status', e.target.value as PaymentStatus)}
                        >
                            {paymentOptions.map((o) => (
                                <option key={o.value} value={o.value}>
                                    {o.label}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="block text-sm font-medium">
                        Fulfillment Status
                        <select
                            className={inputClass}
                            value={form.data.fulfillment_status}
                            onChange={(e) => form.setData('fulfillment_status', e.target.value as FulfillmentStatus)}
                        >
                            {fulfillmentOptions.map((o) => (
                                <option key={o.value} value={o.value}>
                                    {o.label}
                                </option>
                            ))}
                        </select>
                        <span className="mt-1 block text-xs font-normal text-zinc-400">
                            Setting &ldquo;Cancelled&rdquo; returns items to stock.
                        </span>
                    </label>

                    <label className="block text-sm font-medium">
                        Courier
                        <input
                            className={inputClass}
                            value={form.data.courier_name}
                            onChange={(e) => form.setData('courier_name', e.target.value)}
                            placeholder="e.g. Domex / Koombiyo / Prompt"
                        />
                    </label>
                    <label className="block text-sm font-medium">
                        Tracking Number
                        <input
                            className={inputClass}
                            value={form.data.tracking_number}
                            onChange={(e) => form.setData('tracking_number', e.target.value)}
                            placeholder="Courier tracking no."
                        />
                    </label>
                    <label className="block text-sm font-medium">
                        Admin Note
                        <textarea
                            rows={3}
                            className={inputClass}
                            value={form.data.admin_note}
                            onChange={(e) => form.setData('admin_note', e.target.value)}
                        />
                    </label>

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="w-full rounded-xl bg-brand-700 px-4 py-3 font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                    >
                        {form.processing ? 'Saving…' : 'Save Order'}
                    </button>
                </form>
            </div>
        </AppLayout>
    );
}
