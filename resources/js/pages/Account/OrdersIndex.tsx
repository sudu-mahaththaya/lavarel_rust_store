import { Link, router } from '@inertiajs/react';
import { useState } from 'react';

import AccountLayout from '../../layouts/AccountLayout';
import { formatLKR } from '../../lib/money';
import type { Paginator, Order } from '../../types';
import { fulfillmentLabel, paymentStatusLabel } from '../../types';

interface Props {
    orders: Paginator<Order>;
    search?: string | null;
    fulfillment_status?: string | null;
}

export default function OrdersIndex({ orders, search, fulfillment_status }: Props) {
    const [term, setTerm] = useState(search ?? '');
    const [status, setStatus] = useState(fulfillment_status ?? '');

    const apply = () => {
        router.get(
            '/account/orders',
            {
                ...(term.trim() ? { search: term.trim() } : {}),
                ...(status ? { fulfillment_status: status } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <AccountLayout title="My Orders">
            <div className="flex flex-wrap items-end gap-3">
                <label className="min-w-52 flex-1 text-sm font-medium">
                    Search order number
                    <input
                        className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                        value={term}
                        onChange={(e) => setTerm(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && apply()}
                        placeholder="LK…"
                    />
                </label>
                <label className="text-sm font-medium">
                    Status
                    <select
                        className="mt-1 block rounded-xl border border-stone-300 bg-white px-3 py-2"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="">All statuses</option>
                        {Object.entries(fulfillmentLabel).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </label>
                <button
                    type="button"
                    onClick={apply}
                    className="rounded-xl bg-brand-700 px-5 py-2 font-semibold text-white hover:bg-brand-800"
                >
                    Filter
                </button>
            </div>

            {orders.data.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
                    <p className="text-lg font-semibold">No orders found</p>
                    <p className="mt-1 text-zinc-500">
                        Orders you place while logged in will appear here automatically.
                    </p>
                    <Link
                        href="/"
                        className="mt-4 inline-block rounded-xl bg-brand-700 px-5 py-2.5 font-semibold text-white"
                    >
                        Shop Now
                    </Link>
                </div>
            ) : (
                <div className="mt-6 space-y-3">
                    {orders.data.map((order) => (
                        <div
                            key={order.id}
                            className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-sm"
                        >
                            <div>
                                <Link
                                    href={`/orders/${order.order_number}`}
                                    className="font-bold text-brand-700 hover:underline"
                                >
                                    {order.order_number}
                                </Link>
                                <p className="text-xs text-zinc-400">
                                    {order.created_at ? new Date(order.created_at).toLocaleDateString('en-LK') : ''} ·{' '}
                                    {order.district}
                                </p>
                            </div>
                            <span
                                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                    order.payment_method === 'cod'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-sky-100 text-sky-800'
                                }`}
                            >
                                {order.payment_method === 'cod' ? 'COD' : 'Bank'}
                            </span>
                            <span className="text-zinc-600">
                                {paymentStatusLabel[order.payment_status] ?? order.payment_status}
                            </span>
                            <span className="rounded-full bg-brand-100 px-2.5 py-1 text-xs font-bold text-brand-900">
                                {fulfillmentLabel[order.fulfillment_status] ?? order.fulfillment_status}
                            </span>
                            {order.tracking_number && (
                                <span className="text-xs text-zinc-500">Tracking: {order.tracking_number}</span>
                            )}
                            <span className="ml-auto font-extrabold">{formatLKR(order.total)}</span>
                            <button
                                type="button"
                                onClick={() => router.post(`/orders/${order.order_number}/reorder`)}
                                className="rounded-lg border border-brand-700 px-3 py-1.5 font-semibold text-brand-700 hover:bg-brand-50"
                            >
                                Reorder
                            </button>
                            <Link
                                href={`/orders/${order.order_number}/invoice`}
                                className="font-semibold text-zinc-600 hover:text-brand-700"
                            >
                                Invoice
                            </Link>
                        </div>
                    ))}
                </div>
            )}

            {orders.last_page > 1 && (
                <div className="mt-6 flex items-center justify-center gap-3 text-sm font-medium">
                    {orders.prev_page_url && (
                        <Link
                            href={orders.prev_page_url}
                            className="rounded-lg border border-stone-300 bg-white px-4 py-2"
                        >
                            ← Previous
                        </Link>
                    )}
                    <span>
                        Page {orders.current_page} of {orders.last_page}
                    </span>
                    {orders.next_page_url && (
                        <Link
                            href={orders.next_page_url}
                            className="rounded-lg border border-stone-300 bg-white px-4 py-2"
                        >
                            Next →
                        </Link>
                    )}
                </div>
            )}
        </AccountLayout>
    );
}
