import { Head, Link, router } from '@inertiajs/react';

import AppLayout from '../../../layouts/AppLayout';
import { formatLKR } from '../../../lib/money';
import type { Paginator, Product } from '../../../types';

interface Props {
    products: Paginator<Product>;
}

export default function Index({ products }: Props) {
    return (
        <AppLayout>
            <Head title="Admin Products — KDXStore" />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-3xl font-extrabold">Products</h1>
                <div className="flex gap-2">
                    <Link
                        href="/admin/categories"
                        className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 font-semibold hover:border-brand-600"
                    >
                        Categories
                    </Link>
                    <Link
                        href="/admin/products/create"
                        className="rounded-xl bg-brand-700 px-4 py-2.5 font-semibold text-white hover:bg-brand-800"
                    >
                        + New Product
                    </Link>
                </div>
            </div>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
                <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="bg-stone-50 text-zinc-500">
                        <tr>
                            <th className="px-4 py-3">Product</th>
                            <th>SKU</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Status</th>
                            <th className="px-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.data.map((product) => (
                            <tr key={product.id} className="border-t border-stone-100">
                                <td className="px-4 py-3 font-semibold">{product.name}</td>
                                <td>{product.sku}</td>
                                <td>{product.category?.name ?? '—'}</td>
                                <td>{formatLKR(product.price)}</td>
                                <td>
                                    <span className={product.stock <= 5 ? 'font-bold text-red-600' : ''}>
                                        {product.stock}
                                    </span>
                                </td>
                                <td>
                                    {product.is_active ? (
                                        <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-800">
                                            Active
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-stone-200 px-2 py-0.5 text-xs font-bold text-zinc-600">
                                            Hidden
                                        </span>
                                    )}
                                </td>
                                <td className="px-4 text-right">
                                    <Link
                                        href={`/admin/products/${product.id}/edit`}
                                        className="font-semibold text-brand-700 hover:underline"
                                    >
                                        Edit
                                    </Link>{' '}
                                    <button
                                        type="button"
                                        className="ml-2 font-medium text-red-600 hover:underline"
                                        onClick={() => {
                                            if (confirm(`Delete "${product.name}"?`)) {
                                                router.delete(`/admin/products/${product.id}`);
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
                {products.data.length === 0 && (
                    <p className="px-4 py-10 text-center text-zinc-500">No products yet. Create your first product.</p>
                )}
            </div>

            {products.last_page > 1 && (
                <div className="mt-6 flex items-center justify-center gap-3 text-sm font-medium">
                    {products.prev_page_url && (
                        <Link
                            href={products.prev_page_url}
                            className="rounded-lg border border-stone-300 bg-white px-4 py-2"
                        >
                            ← Previous
                        </Link>
                    )}
                    <span>
                        Page {products.current_page} of {products.last_page}
                    </span>
                    {products.next_page_url && (
                        <Link
                            href={products.next_page_url}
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
