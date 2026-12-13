import { Link, router } from '@inertiajs/react';

import AccountLayout from '../../layouts/AccountLayout';
import type { Paginator, AppNotification } from '../../types';

interface Props {
    notifications: Paginator<AppNotification>;
}

export default function Notifications({ notifications }: Props) {
    return (
        <AccountLayout title="Notifications">
            <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-600">
                    Order updates, payment confirmations and receipt verifications appear here.
                </p>
                <button
                    type="button"
                    onClick={() => router.post('/account/notifications/read-all')}
                    className="rounded-lg border border-brand-700 px-3 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                >
                    Mark all read
                </button>
            </div>

            {notifications.data.length === 0 ? (
                <p className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center text-zinc-500">
                    No notifications yet.
                </p>
            ) : (
                <ul className="mt-5 space-y-3">
                    {notifications.data.map((n) => (
                        <li
                            key={n.id}
                            className={`flex flex-wrap items-start gap-3 rounded-2xl border p-4 ${
                                n.is_read ? 'border-stone-200 bg-white' : 'border-brand-200 bg-brand-50'
                            }`}
                        >
                            <div className="min-w-0 flex-1">
                                <p className="font-bold">
                                    {n.title}
                                    {!n.is_read && (
                                        <span className="ml-2 rounded-full bg-brand-700 px-2 py-0.5 text-xs text-white">
                                            New
                                        </span>
                                    )}
                                </p>
                                <p className="mt-0.5 text-sm text-zinc-600">{n.body}</p>
                                <p className="mt-1 text-xs text-zinc-400">
                                    {n.created_at ? new Date(n.created_at).toLocaleString('en-LK') : ''}
                                </p>
                            </div>
                            {!n.is_read && (
                                <button
                                    type="button"
                                    onClick={() => router.post(`/account/notifications/${n.id}/read`)}
                                    className="text-sm font-semibold text-brand-700 hover:underline"
                                >
                                    Mark read
                                </button>
                            )}
                            <Link
                                href="/account/orders"
                                className="text-sm font-semibold text-zinc-500 hover:text-brand-700"
                            >
                                My Orders →
                            </Link>
                        </li>
                    ))}
                </ul>
            )}

            {notifications.last_page > 1 && (
                <div className="mt-6 flex items-center justify-center gap-3 text-sm font-medium">
                    {notifications.prev_page_url && (
                        <Link
                            href={notifications.prev_page_url}
                            className="rounded-lg border border-stone-300 bg-white px-4 py-2"
                        >
                            ← Previous
                        </Link>
                    )}
                    <span>
                        Page {notifications.current_page} of {notifications.last_page}
                    </span>
                    {notifications.next_page_url && (
                        <Link
                            href={notifications.next_page_url}
                            className="rounded-lg border border-stone-300 bg-white px-4 py-2"
                        >
                            Next →
                        </Link>
                    )}
                </div>
            )}
        </AccountLayout>
    );
}
