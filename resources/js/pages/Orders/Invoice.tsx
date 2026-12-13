import { Head, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import { formatLKR } from '../../lib/money';
import type { BankDetails, Order } from '../../types';
import { fulfillmentLabel, paymentStatusLabel } from '../../types';

interface Props {
    order: Order;
    bank: BankDetails;
}

export default function Invoice({ order, bank }: Props) {
    const isBank = order.payment_method === 'bank_transfer';

    return (
        <AppLayout>
            <Head title={`Invoice ${order.order_number} — KDXStore`} />
            <style>{`@media print { body * { visibility: hidden; } #invoice-sheet, #invoice-sheet * { visibility: visible; } #invoice-sheet { position: absolute; inset: 0; } .no-print { display: none !important; } }`}</style>

            <div className="no-print mb-4 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-bold text-white hover:bg-brand-800"
                >
                    🖨️ Print / Save PDF
                </button>
                <Link
                    href={`/orders/${order.order_number}`}
                    className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold hover:border-brand-600"
                >
                    ← Back to order
                </Link>
            </div>

            <div id="invoice-sheet" className="rounded-2xl border border-stone-200 bg-white p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <p className="text-2xl font-extrabold">
                            KDX<span className="text-brand-700">Store</span>
                        </p>
                        <p className="mt-1 text-sm text-zinc-500">
                            Sri Lanka · {bank.phone}
                            <br />
                            Invoice for online order — Cash on Delivery / Bank Transfer
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-xl font-extrabold">INVOICE</p>
                        <p className="text-sm text-zinc-500">{order.order_number}</p>
                        <p className="text-sm text-zinc-500">
                            {order.created_at ? new Date(order.created_at).toLocaleDateString('en-LK') : ''}
                        </p>
                    </div>
                </div>

                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                    <div className="text-sm">
                        <p className="font-bold tracking-wide text-zinc-500 uppercase">Billed To</p>
                        <p className="mt-1 font-semibold">{order.customer_name}</p>
                        <p className="text-zinc-600">
                            {order.address_line}, {order.city}, {order.district}
                            {order.postal_code && ` — ${order.postal_code}`}
                        </p>
                        <p className="text-zinc-600">
                            {order.phone}
                            {order.secondary_phone && ` / ${order.secondary_phone}`}
                        </p>
                        {order.customer_email && <p className="text-zinc-600">{order.customer_email}</p>}
                    </div>
                    <div className="text-sm sm:text-right">
                        <p className="font-bold tracking-wide text-zinc-500 uppercase">Payment &amp; Delivery</p>
                        <p className="mt-1">
                            Method: <strong>{isBank ? 'Bank Transfer' : 'Cash on Delivery'}</strong>
                        </p>
                        <p>
                            Payment status:{' '}
                            <strong>{paymentStatusLabel[order.payment_status] ?? order.payment_status}</strong>
                        </p>
                        <p>
                            Delivery status:{' '}
                            <strong>{fulfillmentLabel[order.fulfillment_status] ?? order.fulfillment_status}</strong>
                        </p>
                        {order.courier_name && (
                            <p>
                                Courier: <strong>{order.courier_name}</strong>
                                {order.tracking_number && ` · ${order.tracking_number}`}
                            </p>
                        )}
                    </div>
                </div>

                <table className="mt-8 w-full text-left text-sm">
                    <thead>
                        <tr className="border-y border-stone-200 text-zinc-500">
                            <th className="py-2">Item</th>
                            <th>SKU</th>
                            <th className="text-right">Qty</th>
                            <th className="text-right">Unit Price</th>
                            <th className="text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(order.items ?? []).map((item) => (
                            <tr key={item.id} className="border-b border-stone-100">
                                <td className="py-2.5 font-medium">{item.product_name}</td>
                                <td className="text-zinc-500">{item.sku}</td>
                                <td className="text-right">{item.quantity}</td>
                                <td className="text-right">{formatLKR(item.unit_price)}</td>
                                <td className="text-right font-semibold">{formatLKR(item.line_total)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <dl className="ml-auto mt-4 w-full max-w-xs space-y-1 text-sm">
                    <div className="flex justify-between">
                        <dt>Subtotal</dt>
                        <dd>{formatLKR(order.subtotal)}</dd>
                    </div>
                    {Number(order.discount ?? 0) > 0 && (
                        <div className="flex justify-between text-brand-700">
                            <dt>Discount{order.coupon_code ? ` (${order.coupon_code})` : ''}</dt>
                            <dd>−{formatLKR(order.discount)}</dd>
                        </div>
                    )}
                    <div className="flex justify-between">
                        <dt>Delivery ({order.district})</dt>
                        <dd>{formatLKR(order.delivery_fee)}</dd>
                    </div>
                    <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-extrabold">
                        <dt>{isBank ? 'Total (Bank Transfer)' : 'Total to Pay on Delivery'}</dt>
                        <dd>{formatLKR(order.total)}</dd>
                    </div>
                </dl>

                {isBank && (
                    <div className="mt-8 rounded-xl bg-stone-50 p-4 text-sm">
                        <p className="font-bold">Bank Transfer Details</p>
                        <p className="mt-1 text-zinc-600">
                            {bank.bank_name} ({bank.bank_branch}) · Account: <strong>{bank.bank_account_number}</strong>{' '}
                            · Name: <strong>{bank.bank_account_name}</strong> · Reference:{' '}
                            <strong>{order.order_number}</strong>
                        </p>
                    </div>
                )}

                <p className="mt-8 text-xs text-zinc-400">
                    Thank you for shopping with KDX Store Sri Lanka. Please quote your order number {order.order_number}{' '}
                    for any queries. Cash on Delivery orders: please keep the total ready for the courier.
                </p>
            </div>
        </AppLayout>
    );
}
