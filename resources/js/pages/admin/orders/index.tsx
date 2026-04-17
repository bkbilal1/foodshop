import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Order, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Bell, Check, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Orders', href: '/admin/orders' },
];

export default function AdminOrdersIndex({ orders }: { orders: Order[] }) {
    const { pendingOrdersCount } = usePage<SharedData>().props;

    // Auto-refresh every 8s so new orders appear without a manual reload.
    useEffect(() => {
        const id = setInterval(() => {
            router.reload({ only: ['orders', 'pendingOrdersCount'] });
        }, 8000);
        return () => clearInterval(id);
    }, []);

    const pendingOrders = orders.filter((o) => o.status === 'pending');
    const otherOrders = orders.filter((o) => o.status !== 'pending');

    const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
    const [cancelReason, setCancelReason] = useState('');
    const [cancelError, setCancelError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const accept = (order: Order) => {
        router.patch(
            route('admin.orders.status', order.id),
            { status: 'confirmed', cancellation_reason: null },
            { preserveScroll: true },
        );
    };

    const openCancel = (order: Order) => {
        setCancelTarget(order);
        setCancelReason('');
        setCancelError(null);
    };

    const submitCancel = () => {
        if (!cancelTarget) return;
        if (cancelReason.trim().length === 0) {
            setCancelError('Please give the customer a reason.');
            return;
        }
        setSubmitting(true);
        router.patch(
            route('admin.orders.status', cancelTarget.id),
            { status: 'cancelled', cancellation_reason: cancelReason },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCancelTarget(null);
                    setCancelReason('');
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const statusColor = (s: string) => {
        const map: Record<string, string> = {
            pending: 'bg-amber-100 text-amber-800',
            confirmed: 'bg-blue-100 text-blue-800',
            preparing: 'bg-indigo-100 text-indigo-800',
            out_for_delivery: 'bg-purple-100 text-purple-800',
            delivered: 'bg-emerald-100 text-emerald-800',
            cancelled: 'bg-rose-100 text-rose-800',
        };
        return map[s] ?? 'bg-stone-100 text-stone-700';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Orders" />
            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="font-serif text-2xl font-bold">Orders</h1>
                    {pendingOrdersCount > 0 && (
                        <div className="flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md">
                            <Bell className="size-4 animate-pulse" />
                            {pendingOrdersCount} new order{pendingOrdersCount > 1 ? 's' : ''} waiting
                        </div>
                    )}
                </div>

                {/* Pending alert with quick actions */}
                {pendingOrders.length > 0 && (
                    <section className="overflow-hidden rounded-xl border-2 border-amber-300 bg-amber-50 shadow-sm">
                        <header className="flex items-center gap-2 border-b-2 border-amber-200 bg-amber-100 px-5 py-3">
                            <Bell className="size-4 text-amber-700" />
                            <h2 className="font-semibold text-amber-900">New Orders — Action Required</h2>
                        </header>
                        <div className="divide-y divide-amber-200">
                            {pendingOrders.map((o) => (
                                <PendingOrderRow
                                    key={o.id}
                                    order={o}
                                    onAccept={() => accept(o)}
                                    onCancel={() => openCancel(o)}
                                />
                            ))}
                        </div>
                    </section>
                )}

                {/* All orders table */}
                <div className="overflow-hidden rounded-xl border bg-card">
                    <header className="border-b bg-muted/40 px-5 py-3">
                        <h2 className="font-semibold">
                            {pendingOrders.length > 0 ? 'Past Orders' : 'All Orders'}
                        </h2>
                    </header>
                    {/* Mobile: cards */}
                    <div className="space-y-3 p-3 md:hidden">
                        {otherOrders.length === 0 && pendingOrders.length === 0 && (
                            <p className="p-6 text-center text-muted-foreground">No orders yet.</p>
                        )}
                        {otherOrders.map((o) => (
                            <Link
                                key={o.id}
                                href={route('admin.orders.show', o.id)}
                                className="block rounded-lg border p-4 active:scale-[0.99]"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="truncate font-mono text-xs text-muted-foreground">{o.order_number}</div>
                                        <div className="mt-1 truncate font-semibold">{o.user?.name ?? o.customer_name}</div>
                                        <div className="mt-1 text-xs text-muted-foreground">{o.branch?.name}</div>
                                        <div className="mt-1 text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColor(o.status)}`}>
                                            {o.status.replace(/_/g, ' ')}
                                        </span>
                                        <span className="text-base font-bold">Rs {Number(o.total).toFixed(0)}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Tablet+: table */}
                    <table className="hidden w-full text-sm md:table">
                        <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                            <tr>
                                <th className="p-3">Order #</th>
                                <th className="p-3">Customer</th>
                                <th className="p-3">Branch</th>
                                <th className="p-3">Total</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Date</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {otherOrders.length === 0 && pendingOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-6 text-center text-muted-foreground">No orders yet.</td>
                                </tr>
                            ) : (
                                otherOrders.map((o) => (
                                    <tr key={o.id} className="border-t">
                                        <td className="p-3 font-mono text-xs">{o.order_number}</td>
                                        <td className="p-3">{o.user?.name ?? o.customer_name}</td>
                                        <td className="p-3">{o.branch?.name}</td>
                                        <td className="p-3 font-semibold">Rs {Number(o.total).toFixed(0)}</td>
                                        <td className="p-3">
                                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusColor(o.status)}`}>
                                                {o.status.replace(/_/g, ' ')}
                                            </span>
                                        </td>
                                        <td className="p-3 text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</td>
                                        <td className="p-3 text-right">
                                            <Link href={route('admin.orders.show', o.id)} className="text-amber-700 hover:underline">View</Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Cancel reason modal */}
            {cancelTarget && (
                <CancelModal
                    order={cancelTarget}
                    reason={cancelReason}
                    setReason={setCancelReason}
                    error={cancelError}
                    submitting={submitting}
                    onClose={() => setCancelTarget(null)}
                    onSubmit={submitCancel}
                />
            )}
        </AppLayout>
    );
}

function PendingOrderRow({ order, onAccept, onCancel }: { order: Order; onAccept: () => void; onCancel: () => void }) {
    return (
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <div className="flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-semibold text-amber-900">{order.user?.name ?? order.customer_name}</span>
                    <span className="font-mono text-xs text-amber-800">{order.order_number}</span>
                    <span className="text-xs text-amber-800">{new Date(order.created_at).toLocaleString()}</span>
                </div>
                <div className="mt-1 text-sm text-amber-900">
                    {order.branch?.name} · <span className="font-bold">Rs {Number(order.total).toFixed(0)}</span>
                    {' · '}
                    <Link href={route('admin.orders.show', order.id)} className="underline">view details</Link>
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    onClick={onCancel}
                    className="flex flex-1 items-center justify-center gap-1 rounded-md border-2 border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 active:scale-95 sm:flex-initial"
                >
                    <X className="size-4" />
                    Cancel
                </button>
                <button
                    onClick={onAccept}
                    className="flex flex-1 items-center justify-center gap-1 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-emerald-700 active:scale-95 sm:flex-initial"
                >
                    <Check className="size-4" />
                    Accept
                </button>
            </div>
        </div>
    );
}

function CancelModal({
    order,
    reason,
    setReason,
    error,
    submitting,
    onClose,
    onSubmit,
}: {
    order: Order;
    reason: string;
    setReason: (v: string) => void;
    error: string | null;
    submitting: boolean;
    onClose: () => void;
    onSubmit: () => void;
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
            <div className="w-full max-w-md overflow-hidden rounded-t-2xl bg-white sm:rounded-2xl">
                <header className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
                    <div>
                        <h3 className="font-semibold">Cancel order</h3>
                        <p className="text-xs text-stone-500">{order.order_number} · {order.user?.name ?? order.customer_name}</p>
                    </div>
                    <button onClick={onClose} className="rounded-md p-1 hover:bg-stone-100" aria-label="Close">
                        <X className="size-5" />
                    </button>
                </header>
                <div className="p-5">
                    <label className="block text-sm font-medium">
                        Reason for cancelling <span className="text-rose-600">*</span>
                    </label>
                    <p className="mt-1 text-xs text-stone-500">The customer will see this on their order page.</p>
                    <textarea
                        autoFocus
                        rows={4}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="e.g. Sorry — the kitchen is closed early today. Refund issued."
                        className="mt-2 w-full rounded-md border border-rose-300 bg-white px-3 py-2 text-sm focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-600/20"
                    />
                    {error && <p className="mt-1 text-xs font-semibold text-rose-700">{error}</p>}
                </div>
                <footer className="flex gap-2 border-t border-stone-200 bg-stone-50 px-5 py-3">
                    <button
                        onClick={onClose}
                        className="flex-1 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-100"
                    >
                        Keep Order
                    </button>
                    <button
                        onClick={onSubmit}
                        disabled={submitting}
                        className="flex-1 rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                    >
                        {submitting ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                </footer>
            </div>
        </div>
    );
}
