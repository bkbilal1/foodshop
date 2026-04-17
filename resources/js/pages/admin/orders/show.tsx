import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Order } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Orders', href: '/admin/orders' },
];

const STATUSES = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'] as const;

export default function AdminOrderShow({ order }: { order: Order }) {
    const [status, setStatus] = useState(order.status);
    const [reason, setReason] = useState(order.cancellation_reason ?? '');
    const [reasonError, setReasonError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const isCancelling = status === 'cancelled';

    const updateStatus = () => {
        if (isCancelling && reason.trim().length === 0) {
            setReasonError('Please give the customer a reason for cancelling.');
            return;
        }
        setReasonError(null);
        setSaving(true);
        router.patch(
            route('admin.orders.status', order.id),
            { status, cancellation_reason: isCancelling ? reason : null },
            {
                preserveScroll: true,
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Order ${order.order_number}`} />
            <div className="mx-auto w-full max-w-4xl p-4">
                <Link href={route('admin.orders.index')} className="text-sm text-amber-700 hover:underline">&larr; Back to orders</Link>
                <h1 className="mt-2 font-serif text-2xl font-bold">Order {order.order_number}</h1>
                <p className="text-sm text-muted-foreground">Placed on {new Date(order.created_at).toLocaleString()}</p>

                {order.status === 'cancelled' && order.cancellation_reason && (
                    <div className="mt-4 flex items-start gap-3 rounded-xl border-2 border-rose-300 bg-rose-50 p-4 text-rose-900">
                        <AlertTriangle className="mt-0.5 size-5 flex-shrink-0" />
                        <div>
                            <p className="font-semibold">This order was cancelled</p>
                            <p className="text-sm">Reason given: <em>"{order.cancellation_reason}"</em></p>
                        </div>
                    </div>
                )}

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
                            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                                <select
                                    className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/20"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as Order['status'])}
                                >
                                    {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                                </select>
                                <button
                                    onClick={updateStatus}
                                    disabled={saving}
                                    className="rounded-md bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60"
                                >
                                    {saving ? 'Saving...' : 'Save'}
                                </button>
                            </div>

                            {isCancelling && (
                                <div className="mt-4 rounded-lg border-2 border-rose-200 bg-rose-50 p-4">
                                    <label className="block text-sm font-medium text-rose-900">
                                        Reason for cancelling <span className="text-rose-600">*</span>
                                    </label>
                                    <p className="mt-1 text-xs text-rose-800">
                                        The customer will see this message on their order page.
                                    </p>
                                    <textarea
                                        value={reason}
                                        onChange={(e) => {
                                            setReason(e.target.value);
                                            if (reasonError && e.target.value.trim().length > 0) setReasonError(null);
                                        }}
                                        rows={3}
                                        className="mt-2 w-full rounded-md border border-rose-300 bg-white px-3 py-2 text-sm focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-600/20"
                                        placeholder="e.g. Sorry — the kitchen is closed early today. We've issued a refund."
                                    />
                                    {reasonError && <p className="mt-1 text-xs font-semibold text-rose-700">{reasonError}</p>}
                                </div>
                            )}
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
