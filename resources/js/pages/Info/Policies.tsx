import { Head, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import type { ShopInfo } from '../../types';

interface Props {
    shop: ShopInfo;
}

const sections: { title: string; body: string[] }[] = [
    {
        title: 'Delivery',
        body: [
            'We deliver to all 25 districts in Sri Lanka within 2–4 working days after phone confirmation of your order.',
            'Delivery fees are calculated at checkout by district (Colombo Rs 300; Gampaha and Kalutara Rs 350; standard districts Rs 450; remote districts Rs 500–550). Delivery is free on orders over Rs 5,000, based on the discounted subtotal after any coupon.',
            'You will receive a courier name and tracking number on your order page once your parcel is dispatched.',
        ],
    },
    {
        title: 'Payment — Cash on Delivery',
        body: [
            'Cash on Delivery (COD) is our default payment method. Please keep the exact order total ready and pay the courier when your parcel arrives.',
            'Please do not pay anyone other than the courier for a COD order. If anyone asks for advance payment on a COD order, contact us immediately.',
        ],
    },
    {
        title: 'Payment — Bank Transfer',
        body: [
            'You may also pay by direct bank transfer. Our bank details are shown at checkout and on the Contact page. Transfer the exact total, use your order number as the reference, and upload the receipt from your order page.',
            'We verify every receipt manually. Your order payment status changes to “Paid” after verification, and a notification appears in your dashboard. Orders are packed after payment verification.',
        ],
    },
    {
        title: 'Cancellations',
        body: [
            'You may cancel an order before it is dispatched by calling us during opening hours or via your order page. Once dispatched, please refuse the parcel at delivery or contact us to arrange a return.',
        ],
    },
    {
        title: 'Returns & exchanges',
        body: [
            'If an item arrives damaged, faulty, or different from what you ordered, contact us within 7 days of delivery at the phone number or email on the Contact page. We will arrange an exchange, repair, or refund to your bank account.',
            'For change-of-mind returns, items must be unused, unopened and in their original packaging. Return delivery costs are paid by the customer unless the fault is ours.',
        ],
    },
    {
        title: 'Your privacy',
        body: [
            'We use your name, phone, address and email only to process your order, arrange delivery, and contact you about it. We never sell customer information.',
            'Bank receipts you upload are stored privately and can only be viewed by our admin team for payment verification. Order pages for guests are protected by a private link and your phone number.',
        ],
    },
];

export default function Policies({ shop }: Props) {
    return (
        <AppLayout>
            <Head title="Delivery, payment & returns — KDX Store" />

            <h1 className="font-extrabold tracking-tight text-4xl">Delivery, payment & returns</h1>
            <p className="mt-3 max-w-2xl leading-relaxed text-zinc-600">
                The terms below describe how ordering with KDX Store works in plain language. If anything is unclear,
                call us at {shop.phone} during opening hours ({shop.hours}).
            </p>

            <div className="mt-8 space-y-4">
                {sections.map((section) => (
                    <section key={section.title} className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-7">
                        <h2 className="font-serif text-xl font-semibold">{section.title}</h2>
                        {section.body.map((paragraph) => (
                            <p key={paragraph.slice(0, 40)} className="mt-2.5 text-sm leading-relaxed text-zinc-700">
                                {paragraph}
                            </p>
                        ))}
                    </section>
                ))}
            </div>

            <p className="mt-6 text-sm text-zinc-600">
                Read our{' '}
                <Link href="/about" className="font-semibold text-brand-800 underline">
                    story
                </Link>{' '}
                or{' '}
                <Link href="/contact" className="font-semibold text-brand-800 underline">
                    contact us
                </Link>{' '}
                with any questions.
            </p>
        </AppLayout>
    );
}
