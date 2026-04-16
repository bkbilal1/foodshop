import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Order } from '@/types';
import { Head, Link } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Orders', href: '/admin/orders' },
];

export default function AdminOrdersIndex({ orders }: { orders: Order[] }) {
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
                <h1 className="font-serif text-2xl font-bold">Orders</h1>

                <div className="overflow-hidden rounded-xl border bg-card">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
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
                            {orders.length === 0 ? (
                                <tr><td colSpan={7} className="p-6 text-center text-muted-foreground">No orders yet.</td></tr>
                            ) : orders.map((o) => (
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
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
