import { Head, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import type { ShopInfo } from '../../types';

interface Props {
    shop: ShopInfo;
}

export default function Contact({ shop }: Props) {
    const cards = [
        {
            title: 'Support phone / WhatsApp',
            lines: [shop.phone],
            note: 'Fastest way to confirm, change or track an order.',
        },
        {
            title: 'Track your order online',
            lines: ['Order page & dashboard'],
            note: 'Status updates appear live in your account — no need to call.',
        },
        {
            title: 'Email',
            lines: [shop.email],
            note: 'We reply within one working day.',
        },
        {
            title: 'Opening hours',
            lines: [shop.hours],
            note: 'Orders placed after hours are confirmed the next working day.',
        },
    ];

    return (
        <AppLayout>
            <Head title="Contact us — KDX Store Sri Lanka" />

            <h1 className="text-4xl font-extrabold tracking-tight">Contact us</h1>
            <p className="mt-3 max-w-2xl leading-relaxed text-zinc-600">
                Questions about an order, a payment, or a product? Reach our online support team through any of these
                channels. We are an online-only store, so please contact us remotely — there is no walk-in shop to
                visit.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {cards.map((card) => (
                    <div key={card.title} className="card-lift rounded-3xl border border-stone-200 bg-white p-6">
                        <h2 className="text-sm font-bold tracking-widest text-brand-800 uppercase">{card.title}</h2>
                        {card.lines.map((line) => (
                            <p key={line} className="mt-2 text-lg font-semibold text-zinc-900">
                                {line}
                            </p>
                        ))}
                        <p className="mt-1.5 text-sm text-zinc-500">{card.note}</p>
                    </div>
                ))}
            </div>

            <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8" id="bank">
                <h2 className="font-serif text-2xl font-semibold">Bank transfer details</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600">
                    If you choose bank transfer at checkout, please transfer the exact order total to the account below
                    and use your order number as the reference. Then upload the receipt from your order page — we verify
                    it and update your payment status.
                </p>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div className="rounded-2xl bg-stone-50 p-4">
                        <dt className="font-bold text-zinc-500">Bank & branch</dt>
                        <dd className="mt-1 font-semibold">
                            {shop.bank_name} — {shop.bank_branch}
                        </dd>
                    </div>
                    <div className="rounded-2xl bg-stone-50 p-4">
                        <dt className="font-bold text-zinc-500">Account name</dt>
                        <dd className="mt-1 font-semibold">{shop.bank_account_name}</dd>
                    </div>
                    <div className="rounded-2xl bg-stone-50 p-4">
                        <dt className="font-bold text-zinc-500">Account number</dt>
                        <dd className="mt-1 font-semibold tracking-wide">{shop.bank_account_number}</dd>
                    </div>
                    <div className="rounded-2xl bg-stone-50 p-4">
                        <dt className="font-bold text-zinc-500">Your reference</dt>
                        <dd className="mt-1 font-semibold">Your order number (e.g. KDX-2026-0001)</dd>
                    </div>
                </dl>
            </section>

            <p className="mt-6 text-sm text-zinc-600">
                Tracking an existing order? Use{' '}
                <Link href="/track" className="font-semibold text-brand-800 underline">
                    Track Order
                </Link>{' '}
                with your order number and phone number, or sign in to your{' '}
                <Link href="/account" className="font-semibold text-brand-800 underline">
                    customer dashboard
                </Link>
                .
            </p>
        </AppLayout>
    );
}
