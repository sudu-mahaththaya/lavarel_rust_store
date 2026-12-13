import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AppLayout from './AppLayout';
import type { SharedProps } from '../types';

const links = [
    { href: '/account', label: 'Dashboard', match: '/account' },
    { href: '/account/orders', label: 'My Orders', match: '/account/orders' },
    { href: '/account/wishlist', label: 'Wishlist', match: '/account/wishlist' },
    { href: '/account/addresses', label: 'Saved Addresses', match: '/account/addresses' },
    {
        href: '/account/notifications',
        label: 'Notifications',
        match: '/account/notifications',
    },
    { href: '/account/profile', label: 'Profile & Password', match: '/account/profile' },
];

export default function AccountLayout({ title, children }: { title: string; children: ReactNode }) {
    const page = usePage();
    const props = page.props as unknown as SharedProps;
    const path = page.url.split('?')[0];

    return (
        <AppLayout>
            <Head title={`${title} — My Account`} />
            <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
                <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-4">
                    <p className="px-2 text-sm font-bold tracking-wide text-zinc-500 uppercase">My Account</p>
                    <nav className="mt-3 space-y-1">
                        {links.map((link) => {
                            const active = link.href === '/account' ? path === '/account' : path.startsWith(link.match);
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold ${
                                        active
                                            ? 'bg-brand-700 text-white'
                                            : 'text-zinc-700 hover:bg-brand-50 hover:text-brand-800'
                                    }`}
                                >
                                    {link.label}
                                    {link.href === '/account/wishlist' && props.wishlist_count > 0 && (
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                                                active ? 'bg-white text-brand-800' : 'bg-brand-100 text-brand-800'
                                            }`}
                                        >
                                            {props.wishlist_count}
                                        </span>
                                    )}
                                    {link.href === '/account/notifications' && props.notifications_count > 0 && (
                                        <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                                            {props.notifications_count}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                    <div className="mt-4 border-t border-stone-100 px-2 pt-3 text-xs text-zinc-500">
                        <p>
                            Signed in as <strong>{props.auth?.email}</strong>
                        </p>
                        <Link href="/" className="mt-1 inline-block font-semibold text-brand-700">
                            ← Back to shop
                        </Link>
                    </div>
                </aside>
                <div className="min-w-0">
                    <h1 className="text-3xl font-extrabold">{title}</h1>
                    <div className="mt-5">{children}</div>
                </div>
            </div>
        </AppLayout>
    );
}
