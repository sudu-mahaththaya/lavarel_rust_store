import { Head, Link } from '@inertiajs/react';

import AppLayout from '../../../layouts/AppLayout';
import type { Paginator } from '../../../types';

interface Customer {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    is_admin: boolean;
    orders_count?: number;
    created_at?: string;
}

interface Props {
    customers: Paginator<Customer>;
}

export default function Index({ customers }: Props) {
    return (
        <AppLayout>
            <Head title="Admin Customers — KDXStore" />
            <h1 className="text-3xl font-extrabold">Customers</h1>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
                <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="bg-stone-50 text-zinc-500">
                        <tr>
                            <th className="px-4 py-3">Customer</th>
                            <th>Phone</th>
                            <th>Orders</th>
                            <th>Joined</th>
                            <th>Role</th>
                            <th className="px-4 text-right">View</th>
                        </tr>
                    </thead>
                    <tbody>
                        {customers.data.map((customer) => (
                            <tr key={customer.id} className="border-t border-stone-100">
                                <td className="px-4 py-3">
                                    <span className="font-semibold">{customer.name}</span>
                                    <span className="block text-xs text-zinc-500">{customer.email}</span>
                                </td>
                                <td>{customer.phone ?? '—'}</td>
                                <td>{customer.orders_count ?? 0}</td>
                                <td>
                                    {customer.created_at
                                        ? new Date(customer.created_at).toLocaleDateString('en-LK')
                                        : '—'}
                                </td>
                                <td>
                                    {customer.is_admin ? (
                                        <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-bold text-purple-800">
                                            Admin
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-bold text-zinc-600">
                                            Customer
                                        </span>
                                    )}
                                </td>
                                <td className="px-4 text-right">
                                    <Link
                                        href={`/admin/customers/${customer.id}`}
                                        className="font-semibold text-brand-700 hover:underline"
                                    >
                                        Open →
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {customers.data.length === 0 && (
                    <p className="px-4 py-10 text-center text-zinc-500">No customers yet.</p>
                )}
            </div>

            {customers.last_page > 1 && (
                <div className="mt-6 flex items-center justify-center gap-3 text-sm font-medium">
                    {customers.prev_page_url && (
                        <Link
                            href={customers.prev_page_url}
                            className="rounded-lg border border-stone-300 bg-white px-4 py-2"
                        >
                            ← Previous
                        </Link>
                    )}
                    <span>
                        Page {customers.current_page} of {customers.last_page}
                    </span>
                    {customers.next_page_url && (
                        <Link
                            href={customers.next_page_url}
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
