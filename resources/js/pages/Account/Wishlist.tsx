import { Link, router } from '@inertiajs/react';

import AccountLayout from '../../layouts/AccountLayout';
import { formatLKR } from '../../lib/money';
import type { Product } from '../../types';

interface Props {
    items: { id: number; product_id: number; product?: Product | null }[];
}

export default function Wishlist({ items }: Props) {
    return (
        <AccountLayout title="My Wishlist">
            {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
                    <p className="text-4xl">❤️</p>
                    <p className="mt-3 text-lg font-semibold">Nothing saved yet</p>
                    <p className="mt-1 text-zinc-500">Tap the heart on any product to save it here for later.</p>
                    <Link
                        href="/"
                        className="mt-4 inline-block rounded-xl bg-brand-700 px-5 py-2.5 font-semibold text-white"
                    >
                        Browse Products
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) =>
                        item.product ? (
                            <div key={item.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                                <Link href={`/products/${item.product.slug}`}>
                                    {item.product.image_url ? (
                                        <img
                                            src={item.product.image_url}
                                            alt={item.product.name}
                                            className="aspect-square w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex aspect-square items-center justify-center bg-stone-100 text-5xl">
                                            📦
                                        </div>
                                    )}
                                </Link>
                                <div className="p-4">
                                    <Link
                                        href={`/products/${item.product.slug}`}
                                        className="font-semibold hover:text-brand-700"
                                    >
                                        {item.product.name}
                                    </Link>
                                    <p className="mt-1 font-extrabold">{formatLKR(item.product.price)}</p>
                                    <div className="mt-3 flex items-center gap-3">
                                        <button
                                            type="button"
                                            disabled={item.product.stock <= 0}
                                            onClick={() =>
                                                router.post(
                                                    '/cart/items',
                                                    {
                                                        product_id: item.product!.id,
                                                        quantity: 1,
                                                    },
                                                    {
                                                        onSuccess: () => router.visit('/cart'),
                                                    },
                                                )
                                            }
                                            className="rounded-lg bg-brand-700 px-3 py-1.5 text-sm font-bold text-white hover:bg-brand-800 disabled:bg-zinc-300"
                                        >
                                            {item.product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => router.delete(`/account/wishlist/${item.id}`)}
                                            className="text-sm font-medium text-red-600 hover:underline"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : null,
                    )}
                </div>
            )}
        </AccountLayout>
    );
}
