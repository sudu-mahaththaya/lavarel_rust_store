import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '../../../layouts/AppLayout';
import { formatLKR } from '../../../lib/money';
import type { Paginator, Order } from '../../../types';
import { fulfillmentLabel, paymentStatusLabel } from '../../../types';

interface Props {
    orders: Paginator<Order>;
    search?: string | null;
    payment_status?: string | null;
    fulfillment_status?: string | null;
}

const selectClass = 'mt-1 rounded-xl border border-stone-300 bg-white px-3 py-2';

export default function Index({ orders, search, payment_status, fulfillment_status }: Props) {
    const [term, setTerm] = useState(search ?? '');
    const [payment, setPayment] = useState(payment_status ?? '');
    const [fulfillment, setFulfillment] = useState(fulfillment_status ?? '');

    const apply = () => {
        router.get(
            '/admin/orders',
            {
                ...(term.trim() ? { search: term.trim() } : {}),
                ...(payment ? { payment_status: payment } : {}),
                ...(fulfillment ? { fulfillment_status: fulfillment } : {}),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <AppLayout>
            <Head title="Admin Orders — KDXStore" />
            <h1 className="text-3xl font-extrabold">Orders</h1>

            <div className="mt-5 flex flex-wrap items-end gap-3">
                <label className="min-w-52 flex-1 text-sm font-medium">
                    Search order no / phone / name
                    <input
                        className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                        value={term}
                        onChange={(e) => setTerm(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && apply()}
                    />
                </label>
                <label className="text-sm font-medium">
                    Payment
                    <select className={selectClass} value={payment} onChange={(e) => setPayment(e.target.value)}>
                        <option value="">All</option>
                        <option value="cod_pending">COD pending</option>
                        <option value="awaiting_receipt">Awaiting receipt</option>
                        <option value="receipt_uploaded">Receipt to verify</option>
                        <option value="paid">Paid</option>
                        <option value="receipt_rejected">Receipt rejected</option>
                    </select>
                </label>
                <label className="text-sm font-medium">
                    Fulfillment
                    <select
                        className={selectClass}
                        value={fulfillment}
                        onChange={(e) => setFulfillment(e.target.value)}
                    >
                        <option value="">All</option>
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

            <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
                <table className="w-full min-w-[820px] text-left text-sm">
                    <thead className="bg-stone-50 text-zinc-500">
                        <tr>
                            <th className="px-4 py-3">Order</th>
                            <th>Customer</th>
                            <th>District</th>
                            <th>Payment</th>
                            <th>Status</th>
                            <th className="text-right">Total</th>
                            <th className="px-4 text-right">Manage</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.data.map((order) => (
                            <tr key={order.id} className="border-t border-stone-100">
                                <td className="px-4 py-3">
                                    <span className="font-semibold">{order.order_number}</span>
                                    <span className="block text-xs text-zinc-400">
                                        {order.created_at ? new Date(order.created_at).toLocaleDateString('en-LK') : ''}
                                    </span>
                                </td>
                                <td>
                                    {order.customer_name}
                                    <span className="block text-xs text-zinc-500">{order.phone}</span>
                                </td>
                                <td>{order.district}</td>
                                <td>
                                    {order.payment_method === 'cod' ? (
                                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                                            COD
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800">
                                            Bank Transfer
                                        </span>
                                    )}
                                    <span className="block text-xs text-zinc-500">
                                        {paymentStatusLabel[order.payment_status] ?? order.payment_status}
                                    </span>
                                </td>
                                <td>{fulfillmentLabel[order.fulfillment_status] ?? order.fulfillment_status}</td>
                                <td className="text-right font-semibold">{formatLKR(order.total)}</td>
                                <td className="px-4 text-right">
                                    <Link
                                        href={`/admin/orders/${order.id}`}
                                        className="font-semibold text-brand-700 hover:underline"
                                    >
                                        Open →
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {orders.data.length === 0 && <p className="px-4 py-10 text-center text-zinc-500">No orders match.</p>}
            </div>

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
        </AppLayout>
    );
}
