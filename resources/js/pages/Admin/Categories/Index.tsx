import { Head, Link, router, useForm } from '@inertiajs/react';

import AppLayout from '../../../layouts/AppLayout';
import type { Category } from '../../../types';

interface Props {
    categories: Category[];
}

export default function Index({ categories }: Props) {
    const form = useForm({ name: '', description: '', sort_order: '0' });

    return (
        <AppLayout>
            <Head title="Admin Categories — KDXStore" />
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-extrabold">Categories</h1>
                <Link href="/admin/products" className="font-semibold text-brand-700">
                    ← Products
                </Link>
            </div>

            <form
                className="mt-6 grid max-w-2xl gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:grid-cols-[1fr_1fr_100px_auto]"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.transform((data) => ({
                        ...data,
                        sort_order: Number(data.sort_order),
                    }));
                    form.post('/admin/categories', {
                        onSuccess: () => form.reset(),
                    });
                }}
            >
                <label className="text-sm font-medium">
                    Name *
                    <input
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        required
                    />
                    {form.errors.name && <span className="text-red-600">{form.errors.name}</span>}
                </label>
                <label className="text-sm font-medium">
                    Description
                    <input
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                    />
                </label>
                <label className="text-sm font-medium">
                    Sort
                    <input
                        type="number"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
                        value={form.data.sort_order}
                        onChange={(e) => form.setData('sort_order', e.target.value)}
                    />
                </label>
                <button
                    type="submit"
                    disabled={form.processing}
                    className="self-end rounded-xl bg-brand-700 px-4 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                >
                    Add
                </button>
            </form>

            <div className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <table className="w-full text-left text-sm">
                    <thead className="bg-stone-50 text-zinc-500">
                        <tr>
                            <th className="px-4 py-3">Name</th>
                            <th>Slug</th>
                            <th>Products</th>
                            <th className="px-4 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.map((category) => (
                            <tr key={category.id} className="border-t border-stone-100">
                                <td className="px-4 py-3 font-semibold">{category.name}</td>
                                <td>{category.slug}</td>
                                <td>{category.products_count ?? '—'}</td>
                                <td className="px-4 text-right">
                                    <button
                                        type="button"
                                        className="font-medium text-red-600 hover:underline"
                                        onClick={() => {
                                            if (confirm(`Delete category "${category.name}"?`)) {
                                                router.delete(`/admin/categories/${category.id}`);
                                            }
                                        }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {categories.length === 0 && <p className="px-4 py-8 text-center text-zinc-500">No categories yet.</p>}
            </div>
        </AppLayout>
    );
}
