import { Head, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import type { ShopInfo } from '../../types';

interface Props {
    shop: ShopInfo;
}

export default function About({ shop }: Props) {
    return (
        <AppLayout>
            <Head title="About us — KDX Store Sri Lanka" />

            <section className="hero-mesh rounded-[2rem] px-6 py-12 text-white sm:px-10">
                <p className="text-xs font-bold tracking-[0.25em] text-brand-300 uppercase">
                    About KDX Store · Online only
                </p>
                <h1 className="mt-3 max-w-2xl text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
                    Sri Lanka&apos;s online store for everyday essentials.
                </h1>
                <p className="mt-4 max-w-2xl leading-relaxed text-brand-100/90">
                    KDX Store is an online-only shop. There is no walk-in storefront — you order here, we confirm by
                    phone, dispatch from our fulfilment centre, and deliver to your door anywhere in Sri Lanka. You pay
                    cash on delivery, or by bank transfer with receipt upload.
                </p>
            </section>

            <section className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <div className="space-y-4 leading-relaxed text-zinc-700">
                    <h2 className="font-serif text-2xl font-semibold text-zinc-900">Our story</h2>
                    <p>
                        We started as a small online seller supplying everyday essentials — electronics, homeware,
                        fashion and personal care — and grew by delivering to customers from Kandy, Galle, Jaffna and
                        beyond. We built this store around the way Sri Lankans prefer to shop online: order in a minute,
                        confirm by phone, and pay <strong>Cash on Delivery</strong> when the parcel arrives.
                    </p>
                    <p>
                        Every order is confirmed by phone before we pack it. If you prefer to pay in advance, you can
                        transfer to our bank account and upload the receipt — we verify it personally and confirm your
                        payment on your order page.
                    </p>
                    <h2 className="pt-2 font-serif text-2xl font-semibold text-zinc-900">How we work</h2>
                    <ul className="space-y-2.5">
                        {[
                            'Orders are confirmed by phone before dispatch — no surprise charges.',
                            'Delivery fee is shown at checkout, by district. Free over Rs 5,000.',
                            'Every customer gets an account dashboard to track orders, invoices and receipts.',
                            'If something arrives damaged or wrong, tell us within 7 days and we will make it right.',
                        ].map((line) => (
                            <li key={line} className="flex gap-2.5">
                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
                                    ✓
                                </span>
                                <span>{line}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <aside className="h-fit rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
                    <h3 className="text-xl font-extrabold">Talk to our online team</h3>
                    <dl className="mt-4 space-y-3.5 text-sm">
                        <div>
                            <dt className="font-bold text-zinc-500 uppercase tracking-wide text-xs">How to reach us</dt>
                            <dd className="mt-0.5 text-zinc-800">
                                Online only — please call, WhatsApp or email. There is no walk-in shop.
                            </dd>
                        </div>
                        <div>
                            <dt className="font-bold text-zinc-500 uppercase tracking-wide text-xs">
                                Phone / WhatsApp
                            </dt>
                            <dd className="mt-0.5 text-zinc-800">{shop.phone}</dd>
                        </div>
                        <div>
                            <dt className="font-bold text-zinc-500 uppercase tracking-wide text-xs">Email</dt>
                            <dd className="mt-0.5 text-zinc-800">{shop.email}</dd>
                        </div>
                        <div>
                            <dt className="font-bold text-zinc-500 uppercase tracking-wide text-xs">Opening hours</dt>
                            <dd className="mt-0.5 text-zinc-800">{shop.hours}</dd>
                        </div>
                        {shop.business_reg_no && (
                            <div>
                                <dt className="font-bold text-zinc-500 uppercase tracking-wide text-xs">
                                    Business registration
                                </dt>
                                <dd className="mt-0.5 text-zinc-800">{shop.business_reg_no}</dd>
                            </div>
                        )}
                    </dl>
                    <Link
                        href="/contact"
                        className="mt-5 inline-block rounded-full bg-brand-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-900"
                    >
                        Contact us
                    </Link>
                </aside>
            </section>

            <section className="mt-12 grid gap-4 sm:grid-cols-3">
                {[
                    [
                        'Islandwide reach',
                        'We deliver to all 25 districts, from Colombo to Jaffna, within 2–4 working days.',
                    ],
                    ['Pay your way', 'Cash to the courier on delivery, or bank transfer with receipt verification.'],
                    [
                        'Real people, real support',
                        'Our Colombo team answers the phone during opening hours — and confirms every order.',
                    ],
                ].map(([title, body]) => (
                    <div key={title} className="rounded-3xl border border-stone-200 bg-white p-6">
                        <h3 className="font-serif text-lg font-semibold">{title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-600">{body}</p>
                    </div>
                ))}
            </section>
        </AppLayout>
    );
}
