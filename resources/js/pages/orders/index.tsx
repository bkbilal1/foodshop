import PublicLayout from '@/layouts/public-layout';
import { type Order } from '@/types';
import { Head, Link } from '@inertiajs/react';

export default function OrdersIndex({ orders }: { orders: Order[] }) {
    return (
        <PublicLayout>
            <Head title="My Orders — ChammanBiryani" />
            <div className="mx-auto max-w-5xl px-4 py-10">
                <h1 className="font-serif text-3xl font-bold">My Orders</h1>

                {orders.length === 0 ? (
                    <div className="mt-8 rounded-xl bg-white p-10 text-center ring-1 ring-stone-200">
                        <p className="text-stone-600">You haven't placed any orders yet.</p>
                        <Link href={route('menu.index')} className="mt-4 inline-block rounded-md bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700">
                            Browse Menu
                        </Link>
                    </div>
                ) : (
                    <div className="mt-6 overflow-hidden rounded-xl bg-white ring-1 ring-stone-200">
                        <table className="w-full text-sm">
                            <thead className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
                                <tr>
                                    <th className="p-3">Order #</th>
                                    <th className="p-3">Branch</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Total</th>
                                    <th className="p-3">Date</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200">
                                {orders.map((o) => (
                                    <tr key={o.id}>
                                        <td className="p-3 font-mono text-xs">{o.order_number}</td>
                                        <td className="p-3">{o.branch?.name}</td>
                                        <td className="p-3"><StatusBadge status={o.status} /></td>
                                        <td className="p-3 font-semibold">Rs {Number(o.total).toFixed(0)}</td>
                                        <td className="p-3 text-stone-500">{new Date(o.created_at).toLocaleDateString()}</td>
                                        <td className="p-3 text-right">
                                            <Link href={route('orders.show', o.id)} className="text-amber-700 hover:underline">View</Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}

export function StatusBadge({ status }: { status: string }) {
    const map: Record<string, string> = {
        pending: 'bg-amber-100 text-amber-800',
        confirmed: 'bg-blue-100 text-blue-800',
        preparing: 'bg-indigo-100 text-indigo-800',
        out_for_delivery: 'bg-purple-100 text-purple-800',
        delivered: 'bg-emerald-100 text-emerald-800',
        cancelled: 'bg-rose-100 text-rose-800',
    };
    return (
        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${map[status] ?? 'bg-stone-100 text-stone-800'}`}>
            {status.replace(/_/g, ' ')}
        </span>
    );
}
