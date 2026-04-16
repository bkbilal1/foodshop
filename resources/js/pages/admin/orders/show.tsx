import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Order } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Orders', href: '/admin/orders' },
];

const STATUSES = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'] as const;

export default function AdminOrderShow({ order }: { order: Order }) {
    const [status, setStatus] = useState(order.status);

    const updateStatus = () => {
        router.patch(route('admin.orders.status', order.id), { status }, { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Order ${order.order_number}`} />
            <div className="mx-auto w-full max-w-4xl p-4">
                <Link href={route('admin.orders.index')} className="text-sm text-amber-700 hover:underline">&larr; Back to orders</Link>
                <h1 className="mt-2 font-serif text-2xl font-bold">Order {order.order_number}</h1>
                <p className="text-sm text-muted-foreground">Placed on {new Date(order.created_at).toLocaleString()}</p>

                <div className="mt-6 grid gap-6 md:grid-cols-3">
                    <div className="md:col-span-2 space-y-6">
                        <section className="rounded-xl border bg-card p-5">
                            <h2 className="font-semibold">Items</h2>
                            <ul className="mt-3 divide-y divide-border text-sm">
                                {order.items?.map((it) => (
                                    <li key={it.id} className="flex justify-between py-2">
                                        <span>{it.product_name} × {it.quantity}</span>
                                        <span>Rs {Number(it.line_total).toFixed(0)}</span>
                                    </li>
                                ))}
                            </ul>
                            <dl className="mt-4 space-y-1 border-t pt-3 text-sm">
                                <div className="flex justify-between"><dt>Subtotal</dt><dd>Rs {Number(order.subtotal).toFixed(0)}</dd></div>
                                <div className="flex justify-between"><dt>Delivery</dt><dd>Rs {Number(order.delivery_fee).toFixed(0)}</dd></div>
                                <div className="flex justify-between border-t pt-2 text-base font-bold"><dt>Total</dt><dd>Rs {Number(order.total).toFixed(0)}</dd></div>
                            </dl>
                        </section>

                        <section className="rounded-xl border bg-card p-5">
                            <h2 className="font-semibold">Update Status</h2>
                            <div className="mt-3 flex gap-3">
                                <select className="flex-1 rounded-md border bg-background px-3 py-2 text-sm" value={status} onChange={(e) => setStatus(e.target.value as Order['status'])}>
                                    {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                                </select>
                                <button onClick={updateStatus} className="rounded-md bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700">Save</button>
                            </div>
                        </section>
                    </div>

                    <aside className="rounded-xl border bg-card p-5 text-sm">
                        <h2 className="font-semibold">Customer</h2>
                        <p className="mt-2">{order.customer_name}</p>
                        <p className="text-muted-foreground">{order.customer_phone}</p>
                        <p className="text-muted-foreground">{order.customer_address}</p>
                        {order.notes && <p className="mt-2 italic text-muted-foreground">"{order.notes}"</p>}
                        <h2 className="mt-5 font-semibold">Branch</h2>
                        <p className="mt-1 text-muted-foreground">{order.branch?.name}</p>
                        <h2 className="mt-5 font-semibold">Payment</h2>
                        <p className="mt-1 capitalize text-muted-foreground">{order.payment_method}</p>
                    </aside>
                </div>
            </div>
        </AppLayout>
    );
}
