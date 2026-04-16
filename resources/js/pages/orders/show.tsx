import PublicLayout from '@/layouts/public-layout';
import { type Order } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { StatusBadge } from './index';

export default function OrderShow({ order }: { order: Order }) {
    return (
        <PublicLayout>
            <Head title={`Order ${order.order_number}`} />
            <div className="mx-auto max-w-4xl px-4 py-10">
                <Link href={route('orders.index')} className="text-sm text-amber-700 hover:underline">&larr; Back to orders</Link>

                <div className="mt-3 flex items-start justify-between">
                    <div>
                        <h1 className="font-serif text-3xl font-bold">Order {order.order_number}</h1>
                        <p className="text-sm text-stone-500">Placed on {new Date(order.created_at).toLocaleString()}</p>
                    </div>
                    <StatusBadge status={order.status} />
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-3">
                    <div className="md:col-span-2 rounded-xl bg-white p-5 ring-1 ring-stone-200">
                        <h2 className="font-semibold">Items</h2>
                        <ul className="mt-3 divide-y divide-stone-200 text-sm">
                            {order.items?.map((it) => (
                                <li key={it.id} className="flex justify-between py-2">
                                    <span>{it.product_name} × {it.quantity}</span>
                                    <span>Rs {Number(it.line_total).toFixed(0)}</span>
                                </li>
                            ))}
                        </ul>
                        <dl className="mt-4 space-y-2 border-t pt-3 text-sm">
                            <div className="flex justify-between"><dt>Subtotal</dt><dd>Rs {Number(order.subtotal).toFixed(0)}</dd></div>
                            <div className="flex justify-between"><dt>Delivery</dt><dd>Rs {Number(order.delivery_fee).toFixed(0)}</dd></div>
                            <div className="flex justify-between border-t pt-2 text-base font-bold"><dt>Total</dt><dd>Rs {Number(order.total).toFixed(0)}</dd></div>
                        </dl>
                    </div>

                    <aside className="rounded-xl bg-white p-5 ring-1 ring-stone-200 text-sm">
                        <h2 className="font-semibold">Delivery</h2>
                        <p className="mt-2">{order.customer_name}</p>
                        <p className="text-stone-600">{order.customer_phone}</p>
                        <p className="text-stone-600">{order.customer_address}</p>
                        {order.notes && <p className="mt-2 italic text-stone-600">"{order.notes}"</p>}

                        <h2 className="mt-5 font-semibold">Branch</h2>
                        <p className="mt-1 text-stone-600">{order.branch?.name}</p>
                        <p className="text-stone-600">{order.branch?.address}</p>

                        <h2 className="mt-5 font-semibold">Payment</h2>
                        <p className="mt-1 capitalize text-stone-600">{order.payment_method}</p>
                    </aside>
                </div>
            </div>
        </PublicLayout>
    );
}
