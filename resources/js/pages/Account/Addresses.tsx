import { Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

import AccountLayout from '../../layouts/AccountLayout';
import type { Address, DistrictFee } from '../../types';

interface Props {
    addresses: Address[];
    districts: DistrictFee[];
    full_name?: string | null;
    phone?: string | null;
}

const inputClass = 'mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5';

type FormData = {
    label: string;
    full_name: string;
    phone: string;
    address_line: string;
    city: string;
    district: string;
    postal_code: string;
    is_default: boolean;
};

const emptyForm = (fullName?: string | null, phone?: string | null): FormData => ({
    label: 'Home',
    full_name: fullName ?? '',
    phone: phone ?? '',
    address_line: '',
    city: '',
    district: '',
    postal_code: '',
    is_default: false,
});

export default function Addresses({ addresses, districts, full_name, phone }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const form = useForm<FormData>(emptyForm(full_name, phone));

    const startEdit = (address: Address) => {
        setEditingId(address.id);
        form.setData({
            label: address.label,
            full_name: address.full_name,
            phone: address.phone,
            address_line: address.address_line,
            city: address.city,
            district: address.district,
            postal_code: address.postal_code ?? '',
            is_default: address.is_default,
        });
    };

    const cancel = () => {
        setEditingId(null);
        form.reset();
        form.setData(emptyForm(full_name, phone));
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingId) {
            form.patch(`/account/addresses/${editingId}`, {
                onSuccess: cancel,
            });
        } else {
            form.post('/account/addresses', {
                onSuccess: cancel,
                preserveScroll: true,
            });
        }
    };

    const err = (field: string) => (form.errors as Record<string, string | undefined>)[field];

    return (
        <AccountLayout title="Saved Addresses">
            <p className="text-zinc-600">
                Save your delivery addresses once — at checkout you can pick one and it fills the form automatically.
                Your default address is pre-selected.
            </p>

            <form onSubmit={submit} className="mt-5 rounded-2xl border border-stone-200 bg-white p-5">
                <h2 className="font-extrabold">{editingId ? 'Edit Address' : 'Add New Address'}</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-medium">
                        Label
                        <select
                            className={inputClass}
                            value={form.data.label}
                            onChange={(e) => form.setData('label', e.target.value)}
                        >
                            <option>Home</option>
                            <option>Office</option>
                            <option>Shop</option>
                            <option>Other</option>
                        </select>
                    </label>
                    <label className="text-sm font-medium">
                        Full Name *
                        <input
                            className={inputClass}
                            value={form.data.full_name}
                            onChange={(e) => form.setData('full_name', e.target.value)}
                            required
                        />
                        {err('full_name') && <span className="text-red-600">{err('full_name')}</span>}
                    </label>
                    <label className="text-sm font-medium">
                        Mobile Number *
                        <input
                            className={inputClass}
                            value={form.data.phone}
                            onChange={(e) => form.setData('phone', e.target.value)}
                            placeholder="0771234567"
                            required
                        />
                        {err('phone') && <span className="text-red-600">{err('phone')}</span>}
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
                                    {d.district}
                                </option>
                            ))}
                        </select>
                        {err('district') && <span className="text-red-600">{err('district')}</span>}
                    </label>
                    <label className="text-sm font-medium sm:col-span-2">
                        Address *
                        <input
                            className={inputClass}
                            value={form.data.address_line}
                            onChange={(e) => form.setData('address_line', e.target.value)}
                            placeholder="House / street / area"
                            required
                        />
                        {err('address_line') && <span className="text-red-600">{err('address_line')}</span>}
                    </label>
                    <label className="text-sm font-medium">
                        City *
                        <input
                            className={inputClass}
                            value={form.data.city}
                            onChange={(e) => form.setData('city', e.target.value)}
                            required
                        />
                        {err('city') && <span className="text-red-600">{err('city')}</span>}
                    </label>
                    <label className="text-sm font-medium">
                        Postal Code
                        <input
                            className={inputClass}
                            value={form.data.postal_code}
                            onChange={(e) => form.setData('postal_code', e.target.value)}
                        />
                    </label>
                </div>
                <label className="mt-4 flex items-center gap-2 text-sm font-medium">
                    <input
                        type="checkbox"
                        checked={form.data.is_default}
                        onChange={(e) => form.setData('is_default', e.target.checked)}
                    />
                    Use as my default delivery address
                </label>
                <div className="mt-4 flex gap-3">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-xl bg-brand-700 px-5 py-2.5 font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                    >
                        {editingId ? 'Save Changes' : 'Save Address'}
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

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {addresses.map((address) => (
                    <div key={address.id} className="rounded-2xl border border-stone-200 bg-white p-4">
                        <div className="flex items-start justify-between">
                            <p className="font-extrabold">
                                {address.label}
                                {address.is_default && (
                                    <span className="ml-2 rounded-full bg-brand-700 px-2 py-0.5 text-xs text-white">
                                        Default
                                    </span>
                                )}
                            </p>
                            <div className="flex gap-3 text-sm font-semibold">
                                <button
                                    type="button"
                                    onClick={() => startEdit(address)}
                                    className="text-brand-700 hover:underline"
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (confirm('Remove this address?')) {
                                            router.delete(`/account/addresses/${address.id}`);
                                        }
                                    }}
                                    className="text-red-600 hover:underline"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                        <p className="mt-2 text-sm">
                            <strong>{address.full_name}</strong> — {address.phone}
                        </p>
                        <p className="mt-1 text-sm text-zinc-600">
                            {address.address_line}, {address.city}, {address.district}
                            {address.postal_code && ` — ${address.postal_code}`}
                        </p>
                        {!address.is_default && (
                            <button
                                type="button"
                                onClick={() => router.post(`/account/addresses/${address.id}/default`)}
                                className="mt-3 text-sm font-semibold text-brand-700 hover:underline"
                            >
                                Set as default
                            </button>
                        )}
                    </div>
                ))}
            </div>
            {addresses.length === 0 && (
                <p className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center text-zinc-500">
                    No saved addresses yet — add your first one above.
                </p>
            )}
            <p className="mt-4 text-sm">
                <Link href="/checkout" className="font-semibold text-brand-700">
                    Go to checkout →
                </Link>
            </p>
        </AccountLayout>
    );
}
