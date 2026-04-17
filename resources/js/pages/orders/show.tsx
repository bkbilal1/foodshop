import PublicLayout from '@/layouts/public-layout';
import { type Order } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Bike, CheckCircle2, ChefHat, Clock, PackageCheck, XCircle } from 'lucide-react';
import { useEffect } from 'react';
import { StatusBadge } from './index';

const STATUS_MESSAGES: Record<Order['status'], { title: string; body: string; tone: string; Icon: typeof Clock }> = {
    pending: {
        title: 'Order received',
        body: "We've received your order and it's awaiting confirmation from the branch.",
        tone: 'bg-amber-50 border-amber-300 text-amber-900',
        Icon: Clock,
    },
    confirmed: {
        title: 'Your order is accepted! 🎉',
        body: 'It will arrive very soon. Thanks for ordering with ChammanBiryani!',
        tone: 'bg-emerald-50 border-emerald-300 text-emerald-900',
        Icon: CheckCircle2,
    },
    preparing: {
        title: 'Our chef is on it',
        body: 'Your food is being prepared fresh in our kitchen.',
        tone: 'bg-indigo-50 border-indigo-300 text-indigo-900',
        Icon: ChefHat,
    },
    out_for_delivery: {
        title: 'On the way!',
        body: 'Your rider has picked up your order and is heading to you.',
        tone: 'bg-purple-50 border-purple-300 text-purple-900',
        Icon: Bike,
    },
    delivered: {
        title: 'Delivered — enjoy your meal!',
        body: "We hope you loved it. We'd love to serve you again soon.",
        tone: 'bg-emerald-50 border-emerald-300 text-emerald-900',
        Icon: PackageCheck,
    },
    cancelled: {
        title: 'Order cancelled',
        body: 'This order was cancelled. Please contact the branch if this seems wrong.',
        tone: 'bg-rose-50 border-rose-300 text-rose-900',
        Icon: XCircle,
    },
};

export default function OrderShow({ order }: { order: Order }) {
    const msg = { ...STATUS_MESSAGES[order.status] };
    if (order.status === 'cancelled' && order.cancellation_reason) {
        msg.body = `Reason: "${order.cancellation_reason}"`;
    }

    // Auto-refresh every 8s so customer sees status changes live (stops once delivered/cancelled).
    useEffect(() => {
        if (order.status === 'delivered' || order.status === 'cancelled') return;

        const id = setInterval(() => {
            router.reload({ only: ['order'] });
        }, 8000);

        return () => clearInterval(id);
    }, [order.status]);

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

                {/* Status banner */}
                <div className={`mt-6 flex items-start gap-3 rounded-xl border-2 p-4 ${msg.tone}`}>
                    <msg.Icon className="mt-0.5 size-6 flex-shrink-0" />
                    <div className="flex-1">
                        <p className="font-semibold">{msg.title}</p>
                        <p className="text-sm">{msg.body}</p>
                    </div>
                </div>

                {/* Status timeline */}
                <Timeline currentStatus={order.status} />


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

const TIMELINE_STEPS: { key: Order['status']; label: string }[] = [
    { key: 'pending', label: 'Placed' },
    { key: 'confirmed', label: 'Accepted' },
    { key: 'preparing', label: 'Preparing' },
    { key: 'out_for_delivery', label: 'On the way' },
    { key: 'delivered', label: 'Delivered' },
];

function Timeline({ currentStatus }: { currentStatus: Order['status'] }) {
    if (currentStatus === 'cancelled') return null;
    const currentIndex = TIMELINE_STEPS.findIndex((s) => s.key === currentStatus);

    return (
        <div className="mt-6 rounded-xl bg-white p-5 ring-1 ring-stone-200">
            <div className="flex items-center justify-between">
                {TIMELINE_STEPS.map((step, i) => {
                    const done = i <= currentIndex;
                    const active = i === currentIndex;
                    return (
                        <div key={step.key} className="flex flex-1 flex-col items-center text-center">
                            <div className="relative w-full">
                                {i > 0 && (
                                    <div className={`absolute top-4 right-1/2 h-0.5 w-full ${i <= currentIndex ? 'bg-amber-600' : 'bg-stone-200'}`} />
                                )}
                                <div
                                    className={`relative mx-auto flex size-8 items-center justify-center rounded-full text-xs font-bold ${
                                        done ? 'bg-amber-600 text-white' : 'bg-stone-200 text-stone-400'
                                    } ${active ? 'ring-4 ring-amber-200' : ''}`}
                                >
                                    {done ? '✓' : i + 1}
                                </div>
                            </div>
                            <span className={`mt-2 text-xs ${active ? 'font-semibold text-stone-900' : 'text-stone-500'}`}>
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
