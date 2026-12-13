import { Head, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import { formatLKR } from '../../lib/money';
import type { Order } from '../../types';
import { fulfillmentLabel, paymentStatusLabel } from '../../types';

interface Props {
    stats: {
        total_orders: number;
        pending_receipts: number;
        cod_orders: number;
        revenue: string | null;
        low_stock: number;
    };
    recent_orders: Order[];
}

export default function Dashboard({ stats, recent_orders }: Props) {
    const cards = [
        { label: 'Total Orders', value: String(stats.total_orders), href: '/admin/orders' },
        {
            label: 'Bank Receipts to Verify',
            value: String(stats.pending_receipts),
            href: '/admin/orders?payment_status=receipt_uploaded',
        },
        {
            label: 'COD Orders',
            value: String(stats.cod_orders),
            href: '/admin/orders',
        },
        { label: 'Revenue (paid / delivered)', value: formatLKR(stats.revenue ?? '0'), href: '' },
        {
            label: 'Low Stock Products (≤ 5)',
            value: String(stats.low_stock),
            href: '/admin/products',
        },
    ];

    return (
        <AppLayout>
            <Head title="Admin Dashboard — KDXStore" />
            <h1 className="text-3xl font-extrabold">Admin Dashboard</h1>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {cards.map((card) => (
                    <div key={card.label} className="rounded-2xl border border-stone-200 bg-white p-4">
                        <p className="text-2xl font-extrabold">{card.value}</p>
                        {card.href ? (
                            <Link
                                href={card.href}
                                className="mt-1 block text-sm font-medium text-zinc-600 hover:text-brand-700"
                            >
                                {card.label} →
                            </Link>
                        ) : (
                            <p className="mt-1 text-sm text-zinc-600">{card.label}</p>
                        )}
                    </div>
                ))}
            </div>

            <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-5">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold">Latest Orders</h2>
                    <Link href="/admin/orders" className="text-sm font-semibold text-brand-700">
                        View all →
                    </Link>
                </div>
                <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm">
                        <thead className="text-zinc-500">
                            <tr>
                                <th className="py-2">Order</th>
                                <th>Customer</th>
                                <th>Payment</th>
                                <th>Status</th>
                                <th className="text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recent_orders.map((order) => (
                                <tr key={order.id} className="border-t border-stone-100">
                                    <td className="py-2.5">
                                        <Link
                                            href={`/admin/orders/${order.id}`}
                                            className="font-semibold text-brand-700 hover:underline"
                                        >
                                            {order.order_number}
                                        </Link>
                                    </td>
                                    <td>
                                        {order.customer_name} · {order.phone}
                                    </td>
                                    <td>
                                        {order.payment_method === 'cod' ? 'COD' : 'Bank'} —{' '}
                                        {paymentStatusLabel[order.payment_status] ?? order.payment_status}
                                    </td>
                                    <td>{fulfillmentLabel[order.fulfillment_status] ?? order.fulfillment_status}</td>
                                    <td className="text-right font-semibold">{formatLKR(order.total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {recent_orders.length === 0 && <p className="py-6 text-center text-zinc-500">No orders yet.</p>}
                </div>
            </section>
        </AppLayout>
    );
}
