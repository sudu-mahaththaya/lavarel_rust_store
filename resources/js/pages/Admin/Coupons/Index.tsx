import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '../../../layouts/AppLayout';
import { formatLKR } from '../../../lib/money';
import type { Coupon } from '../../../types';

interface Props {
    coupons: Coupon[];
}

type FormData = {
    code: string;
    description: string;
    discount_type: 'percent' | 'fixed_amount';
    discount_value: string;
    min_subtotal: string;
    max_uses: string;
    expires_at: string;
    is_active: boolean;
};

const empty: FormData = {
    code: '',
    description: '',
    discount_type: 'percent',
    discount_value: '',
    min_subtotal: '',
    max_uses: '',
    expires_at: '',
    is_active: true,
};

const inputClass = 'mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2';

export default function Index({ coupons }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const form = useForm<FormData>({ ...empty });

    const payload = () => ({
        ...form.data,
        min_subtotal: form.data.min_subtotal === '' ? '' : form.data.min_subtotal,
        max_uses: form.data.max_uses === '' ? '' : Number(form.data.max_uses),
    });

    const startEdit = (c: Coupon) => {
        setEditingId(c.id);
        form.setData({
            code: c.code,
            description: c.description ?? '',
            discount_type: c.discount_type,
            discount_value: c.discount_value,
            min_subtotal: c.min_subtotal ?? '',
            max_uses: c.max_uses ? String(c.max_uses) : '',
            expires_at: c.expires_at ? c.expires_at.slice(0, 16) : '',
            is_active: c.is_active,
        });
    };

    const cancel = () => {
        setEditingId(null);
        form.setData({ ...empty });
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform(payload);
        if (editingId) {
            form.patch(`/admin/coupons/${editingId}`, { onSuccess: cancel });
        } else {
            form.post('/admin/coupons', { onSuccess: cancel, preserveScroll: true });
        }
    };

    const err = (f: string) => (form.errors as Record<string, string | undefined>)[f];

    return (
        <AppLayout>
            <Head title="Admin Coupons — KDXStore" />
            <h1 className="text-3xl font-extrabold">Coupon Codes</h1>
            <p className="mt-1 text-zinc-600">
                Customers apply codes in the cart. Percent = % off subtotal; Fixed = Rs amount off. Delivery fee is
                calculated after the discount.
            </p>

            <form onSubmit={submit} className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
                <h2 className="font-extrabold">{editingId ? 'Edit Coupon' : 'Create Coupon'}</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="text-sm font-medium">
                        Code *
                        <input
                            className={`${inputClass} uppercase`}
                            value={form.data.code}
                            onChange={(e) => form.setData('code', e.target.value.toUpperCase())}
                            placeholder="WELCOME10"
                            required
                        />
                        {err('code') && <span className="text-red-600">{err('code')}</span>}
                    </label>
                    <label className="text-sm font-medium">
                        Type *
                        <select
                            className={inputClass}
                            value={form.data.discount_type}
                            onChange={(e) => form.setData('discount_type', e.target.value as FormData['discount_type'])}
                        >
                            <option value="percent">Percent off</option>
                            <option value="fixed_amount">Fixed Rs off</option>
                        </select>
                    </label>
                    <label className="text-sm font-medium">
                        Value *{' '}
                        <span className="font-normal text-zinc-400">
                            ({form.data.discount_type === 'percent' ? '%' : 'Rs'})
                        </span>
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            className={inputClass}
                            value={form.data.discount_value}
                            onChange={(e) => form.setData('discount_value', e.target.value)}
                            required
                        />
                        {err('discount_value') && <span className="text-red-600">{err('discount_value')}</span>}
                    </label>
                    <label className="text-sm font-medium">
                        Min Subtotal (Rs)
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            className={inputClass}
                            value={form.data.min_subtotal}
                            onChange={(e) => form.setData('min_subtotal', e.target.value)}
                            placeholder="Optional"
                        />
                    </label>
                    <label className="text-sm font-medium">
                        Max Uses
                        <input
                            type="number"
                            min="1"
                            className={inputClass}
                            value={form.data.max_uses}
                            onChange={(e) => form.setData('max_uses', e.target.value)}
                            placeholder="Unlimited"
                        />
                    </label>
                    <label className="text-sm font-medium">
                        Expires At
                        <input
                            type="datetime-local"
                            className={inputClass}
                            value={form.data.expires_at}
                            onChange={(e) => form.setData('expires_at', e.target.value)}
                        />
                        {err('expires_at') && <span className="text-red-600">{err('expires_at')}</span>}
                    </label>
                    <label className="text-sm font-medium sm:col-span-2">
                        Description
                        <input
                            className={inputClass}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            placeholder="e.g. 10% off first order"
                        />
                    </label>
                </div>
                <label className="mt-3 flex items-center gap-2 text-sm font-medium">
                    <input
                        type="checkbox"
                        checked={form.data.is_active}
                        onChange={(e) => form.setData('is_active', e.target.checked)}
                    />
                    Active
                </label>
                <div className="mt-4 flex gap-3">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-xl bg-brand-700 px-5 py-2.5 font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                    >
                        {editingId ? 'Save Coupon' : 'Create Coupon'}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            onClick={cancel}
                            className="rounded-xl border border-stone-300 px-4 py-2.5 font-semibold"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
                <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-stone-50 text-zinc-500">
                        <tr>
                            <th className="px-4 py-3">Code</th>
                            <th>Discount</th>
                            <th>Min Subtotal</th>
                            <th>Uses</th>
                            <th>Expires</th>
                            <th>Status</th>
                            <th className="px-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {coupons.map((c) => (
                            <tr key={c.id} className="border-t border-stone-100">
                                <td className="px-4 py-3 font-bold">{c.code}</td>
                                <td>
                                    {c.discount_type === 'percent'
                                        ? `${c.discount_value}% off`
                                        : `${formatLKR(c.discount_value)} off`}
                                    {c.description && (
                                        <span className="block text-xs text-zinc-400">{c.description}</span>
                                    )}
                                </td>
                                <td>{c.min_subtotal ? formatLKR(c.min_subtotal) : '—'}</td>
                                <td>
                                    {c.times_used}
                                    {c.max_uses ? ` / ${c.max_uses}` : ''}
                                </td>
                                <td>{c.expires_at ? c.expires_at.slice(0, 16).replace('T', ' ') : 'Never'}</td>
                                <td>
                                    {c.is_active ? (
                                        <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-800">
                                            Active
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-stone-200 px-2 py-0.5 text-xs font-bold text-zinc-600">
                                            Off
                                        </span>
                                    )}
                                </td>
                                <td className="px-4 text-right">
                                    <button
                                        type="button"
                                        onClick={() => startEdit(c)}
                                        className="font-semibold text-brand-700 hover:underline"
                                    >
                                        Edit
                                    </button>{' '}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (confirm(`Delete coupon ${c.code}?`)) {
                                                router.delete(`/admin/coupons/${c.id}`);
                                            }
                                        }}
                                        className="ml-2 font-medium text-red-600 hover:underline"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {coupons.length === 0 && <p className="px-4 py-10 text-center text-zinc-500">No coupons yet.</p>}
            </div>
            <p className="mt-4 text-sm">
                <Link href="/admin" className="font-semibold text-brand-700">
                    ← Dashboard
                </Link>
            </p>
        </AppLayout>
    );
}
