import { Head, useForm } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';

export default function Track() {
    const form = useForm({ order_number: '', phone: '' });

    return (
        <AppLayout>
            <Head title="Track Your Order — KDXStore" />
            <div className="mx-auto max-w-md">
                <h1 className="text-3xl font-extrabold">Track Your Order</h1>
                <p className="mt-1 text-zinc-600">
                    Enter the order number from your confirmation (e.g. LK3F9A2B8C1D) and the mobile number used at
                    checkout.
                </p>

                <form
                    className="mt-6 space-y-4 rounded-2xl border border-stone-200 bg-white p-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/track');
                    }}
                >
                    <label className="block text-sm font-medium">
                        Order Number *
                        <input
                            className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 uppercase"
                            value={form.data.order_number}
                            onChange={(e) => form.setData('order_number', e.target.value)}
                            placeholder="LK…"
                            required
                        />
                        {form.errors.order_number && <span className="text-red-600">{form.errors.order_number}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Mobile Number *
                        <input
                            className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5"
                            value={form.data.phone}
                            onChange={(e) => form.setData('phone', e.target.value)}
                            placeholder="0771234567"
                            required
                        />
                        {form.errors.phone && <span className="text-red-600">{form.errors.phone}</span>}
                    </label>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="w-full rounded-xl bg-brand-700 px-4 py-3 font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                    >
                        {form.processing ? 'Searching…' : 'Track Order'}
                    </button>
                </form>
            </div>
        </AppLayout>
    );
}
