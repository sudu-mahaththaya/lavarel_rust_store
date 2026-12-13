import { Link, router } from '@inertiajs/react';

import AccountLayout from '../../layouts/AccountLayout';
import { formatLKR } from '../../lib/money';
import type { AppNotification, Order } from '../../types';
import { fulfillmentLabel, paymentStatusLabel } from '../../types';

interface Props {
    user_name: string;
    user_email: string;
    stats: {
        total_orders: number;
        active_orders: number;
        delivered: number;
        cod_to_pay: string;
        wishlist_count: number;
        unread_notifications: number;
    };
    recent_orders: Order[];
    notifications: AppNotification[];
}

export default function Dashboard({ user_name, stats, recent_orders, notifications }: Props) {
    const cards = [
        { label: 'Total Orders', value: stats.total_orders, icon: '🧾' },
        { label: 'Active Orders', value: stats.active_orders, icon: '🚚' },
        { label: 'Delivered', value: stats.delivered, icon: '✅' },
        { label: 'Wishlist Items', value: stats.wishlist_count, icon: '❤️' },
        { label: 'Unread Notifications', value: stats.unread_notifications, icon: '🔔' },
    ];

    return (
        <AccountLayout title={`Hello, ${user_name.split(' ')[0]}`}>
            <div className="hero-mesh animate-fade-up overflow-hidden rounded-[2rem] p-6 text-white shadow-xl sm:p-8">
                <div className="flex flex-wrap items-center gap-4">
                    <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white/15 text-2xl font-black backdrop-blur">
                        {user_name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="text-2xl font-black">Welcome back, {user_name.split(' ')[0]}! 👋</p>
                        <p className="mt-1 text-sm text-brand-100/90">
                            Track COD & bank orders, reorder favourites in one tap, and manage saved addresses for
                            faster checkout.
                        </p>
                    </div>
                    <Link
                        href="/"
                        className="btn-shine rounded-full bg-amber-400 px-5 py-2.5 font-extrabold text-amber-950 shadow-lg transition hover:bg-amber-300 active:scale-95"
                    >
                        Continue shopping
                    </Link>
                </div>
                <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold">
                    <Link
                        href="/account/orders"
                        className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur transition hover:bg-white/25"
                    >
                        🧾 My orders
                    </Link>
                    <Link
                        href="/account/wishlist"
                        className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur transition hover:bg-white/25"
                    >
                        ❤️ Wishlist
                    </Link>
                    <Link
                        href="/account/addresses"
                        className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur transition hover:bg-white/25"
                    >
                        📍 Addresses
                    </Link>
                    <Link
                        href="/?on_sale=true"
                        className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur transition hover:bg-white/25"
                    >
                        🔥 Deals
                    </Link>
                </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {cards.map((card) => (
                    <div key={card.label} className="card-lift rounded-3xl border border-stone-200 bg-white p-4">
                        <p className="text-xl">{card.icon}</p>
                        <p className="mt-1 text-2xl font-black">{card.value}</p>
                        <p className="mt-1 text-sm text-zinc-600">{card.label}</p>
                    </div>
                ))}
            </div>

            {Number(stats.cod_to_pay) > 0 && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    <strong>Cash to keep ready:</strong> {formatLKR(stats.cod_to_pay)} across your COD orders — pay the
                    courier when each parcel arrives.
                </div>
            )}

            <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold">Recent Orders</h2>
                    <Link href="/account/orders" className="text-sm font-semibold text-brand-700">
                        View all →
                    </Link>
                </div>
                {recent_orders.length === 0 ? (
                    <div className="py-8 text-center">
                        <p className="text-zinc-500">You have not placed any orders yet.</p>
                        <Link
                            href="/"
                            className="mt-3 inline-block rounded-xl bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800"
                        >
                            Start Shopping — COD Available
                        </Link>
                    </div>
                ) : (
                    <ul className="mt-3 divide-y divide-stone-100">
                        {recent_orders.map((order) => (
                            <li key={order.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                                <Link
                                    href={`/orders/${order.order_number}`}
                                    className="font-bold text-brand-700 hover:underline"
                                >
                                    {order.order_number}
                                </Link>
                                <span className="text-zinc-500">
                                    {order.payment_method === 'cod' ? 'COD' : 'Bank Transfer'} ·{' '}
                                    {paymentStatusLabel[order.payment_status] ?? order.payment_status}
                                </span>
                                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-800">
                                    {fulfillmentLabel[order.fulfillment_status] ?? order.fulfillment_status}
                                </span>
                                <span className="ml-auto font-semibold">{formatLKR(order.total)}</span>
                                <button
                                    type="button"
                                    onClick={() => router.post(`/orders/${order.order_number}/reorder`)}
                                    className="rounded-lg border border-brand-700 px-3 py-1 font-semibold text-brand-700 hover:bg-brand-50"
                                >
                                    Reorder
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold">Latest Notifications</h2>
                    <Link href="/account/notifications" className="text-sm font-semibold text-brand-700">
                        All notifications →
                    </Link>
                </div>
                {notifications.length === 0 ? (
                    <p className="py-6 text-center text-zinc-500">
                        No notifications yet. Order updates will appear here.
                    </p>
                ) : (
                    <ul className="mt-3 space-y-2">
                        {notifications.map((n) => (
                            <li
                                key={n.id}
                                className={`rounded-xl px-4 py-3 text-sm ${n.is_read ? 'bg-stone-50' : 'bg-brand-50'}`}
                            >
                                <p className="font-bold">{n.title}</p>
                                <p className="mt-0.5 text-zinc-600">{n.body}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <Link
                    href="/account/addresses"
                    className="rounded-2xl border border-stone-200 bg-white p-5 hover:border-brand-600"
                >
                    <p className="text-xl">📍</p>
                    <p className="mt-1 font-bold">Saved Addresses</p>
                    <p className="mt-1 text-sm text-zinc-600">Speed up checkout with your home/office addresses.</p>
                </Link>
                <Link
                    href="/account/wishlist"
                    className="rounded-2xl border border-stone-200 bg-white p-5 hover:border-brand-600"
                >
                    <p className="text-xl">❤️</p>
                    <p className="mt-1 font-bold">Wishlist</p>
                    <p className="mt-1 text-sm text-zinc-600">{stats.wishlist_count} item(s) saved for later.</p>
                </Link>
                <Link
                    href="/account/profile"
                    className="rounded-2xl border border-stone-200 bg-white p-5 hover:border-brand-600"
                >
                    <p className="text-xl">👤</p>
                    <p className="mt-1 font-bold">Profile</p>
                    <p className="mt-1 text-sm text-zinc-600">Update your phone and change your password.</p>
                </Link>
            </div>
        </AccountLayout>
    );
}
