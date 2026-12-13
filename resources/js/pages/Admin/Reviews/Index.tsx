import { Head, Link, router } from '@inertiajs/react';

import AppLayout from '../../../layouts/AppLayout';
import type { Paginator, Review } from '../../../types';

interface Props {
    reviews: Paginator<Review>;
}

export default function Index({ reviews }: Props) {
    return (
        <AppLayout>
            <Head title="Admin Reviews — KDXStore" />
            <h1 className="text-3xl font-extrabold">Product Reviews</h1>
            <p className="mt-1 text-zinc-600">
                Hide reviews that break policy; hidden reviews do not show on product pages.
            </p>

            <div className="mt-6 space-y-3">
                {reviews.data.map((review) => (
                    <article
                        key={review.id}
                        className={`rounded-2xl border bg-white p-5 ${
                            review.is_visible ? 'border-stone-200' : 'border-stone-300 opacity-70'
                        }`}
                    >
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="text-amber-500">
                                {'★'.repeat(review.rating)}
                                <span className="text-stone-300">{'★'.repeat(5 - review.rating)}</span>
                            </span>
                            <strong>{review.user?.name ?? 'Customer'}</strong>
                            <span className="text-zinc-500">
                                on{' '}
                                {review.product ? (
                                    <Link
                                        href={`/products/${review.product.slug}`}
                                        className="font-semibold text-brand-700"
                                    >
                                        {review.product.name}
                                    </Link>
                                ) : (
                                    'a product'
                                )}
                            </span>
                            <span
                                className={`ml-1 rounded-full px-2 py-0.5 text-xs font-bold ${
                                    review.is_visible ? 'bg-brand-100 text-brand-800' : 'bg-stone-200 text-zinc-600'
                                }`}
                            >
                                {review.is_visible ? 'Visible' : 'Hidden'}
                            </span>
                        </div>
                        {review.title && <p className="mt-2 font-bold">{review.title}</p>}
                        <p className="mt-1 text-sm text-zinc-700">{review.body}</p>
                        <div className="mt-3 flex gap-3 text-sm font-semibold">
                            <button
                                type="button"
                                onClick={() => router.post(`/admin/reviews/${review.id}/toggle`)}
                                className="text-brand-700 hover:underline"
                            >
                                {review.is_visible ? 'Hide review' : 'Publish review'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    if (confirm('Delete this review permanently?')) {
                                        router.delete(`/admin/reviews/${review.id}`);
                                    }
                                }}
                                className="text-red-600 hover:underline"
                            >
                                Delete
                            </button>
                        </div>
                    </article>
                ))}
            </div>
            {reviews.data.length === 0 && (
                <p className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center text-zinc-500">
                    No reviews yet.
                </p>
            )}

            {reviews.last_page > 1 && (
                <div className="mt-6 flex items-center justify-center gap-3 text-sm font-medium">
                    {reviews.prev_page_url && (
                        <Link
                            href={reviews.prev_page_url}
                            className="rounded-lg border border-stone-300 bg-white px-4 py-2"
                        >
                            ← Previous
                        </Link>
                    )}
                    <span>
                        Page {reviews.current_page} of {reviews.last_page}
                    </span>
                    {reviews.next_page_url && (
                        <Link
                            href={reviews.next_page_url}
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
