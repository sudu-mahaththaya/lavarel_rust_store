import { Head, Link, router } from '@inertiajs/react';

import AppLayout from '../../../layouts/AppLayout';
import { formatLKR } from '../../../lib/money';
import type { Order } from '../../../types';
import { fulfillmentLabel, paymentStatusLabel } from '../../../types';

interface Customer {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    is_admin: boolean;
    created_at?: string;
}

interface Props {
    customer: Customer;
    orders: Order[];
    orders_count: number;
}

export default function Show({ customer, orders }: Props) {
    const totalSpent = orders.reduce((sum, o) => sum + Number(o.total), 0);

    return (
        <AppLayout>
            <Head title={`${customer.name} — Admin`} />
            <Link href="/admin/customers" className="text-sm font-medium text-brand-700">
                ← All customers
            </Link>

            <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-extrabold">{customer.name}</h1>
                    <p className="mt-1 text-sm text-zinc-500">
                        {customer.email} · {customer.phone ?? 'No phone'} · Joined{' '}
                        {customer.created_at ? new Date(customer.created_at).toLocaleDateString('en-LK') : ''}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        if (
                            confirm(
                                customer.is_admin ? 'Remove admin access from this user?' : 'Make this user an admin?',
                            )
                        ) {
                            router.post(`/admin/customers/${customer.id}/toggle-admin`);
                        }
                    }}
                    className="rounded-xl border border-purple-300 bg-white px-4 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-50"
                >
                    {customer.is_admin ? 'Remove Admin Access' : 'Make Admin'}
                </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-stone-200 bg-white p-4">
                    <p className="text-2xl font-extrabold">{orders.length}</p>
                    <p className="mt-1 text-sm text-zinc-600">Recent orders shown</p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-4">
                    <p className="text-2xl font-extrabold">{formatLKR(totalSpent)}</p>
                    <p className="mt-1 text-sm text-zinc-600">Total of shown orders</p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-4">
                    <p className="text-2xl font-extrabold">{customer.is_admin ? 'Admin' : 'Customer'}</p>
                    <p className="mt-1 text-sm text-zinc-600">Account role</p>
                </div>
            </div>

            <section className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
                <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="bg-stone-50 text-zinc-500">
                        <tr>
                            <th className="px-4 py-3">Order</th>
                            <th>Payment</th>
                            <th>Status</th>
                            <th>District</th>
                            <th className="text-right">Total</th>
                            <th className="px-4 text-right">Open</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order) => (
                            <tr key={order.id} className="border-t border-stone-100">
                                <td className="px-4 py-3 font-semibold">{order.order_number}</td>
                                <td>
                                    {order.payment_method === 'cod' ? 'COD' : 'Bank'} —{' '}
                                    {paymentStatusLabel[order.payment_status] ?? order.payment_status}
                                </td>
                                <td>{fulfillmentLabel[order.fulfillment_status] ?? order.fulfillment_status}</td>
                                <td>{order.district}</td>
                                <td className="text-right font-semibold">{formatLKR(order.total)}</td>
                                <td className="px-4 text-right">
                                    <Link
                                        href={`/admin/orders/${order.id}`}
                                        className="font-semibold text-brand-700 hover:underline"
                                    >
                                        Manage →
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {orders.length === 0 && (
                    <p className="px-4 py-10 text-center text-zinc-500">This customer has not ordered yet.</p>
                )}
            </section>
        </AppLayout>
    );
}
