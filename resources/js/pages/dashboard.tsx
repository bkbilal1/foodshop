import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Order, type UserRole } from '@/types';
import { Head, Link } from '@inertiajs/react';

interface Stat {
    label: string;
    value: string | number;
}

interface Props {
    stats: Stat[];
    recentOrders: Order[];
    role: UserRole;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

export default function Dashboard({ stats, recentOrders, role }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <div>
                    <h1 className="font-serif text-2xl font-bold">
                        {role === 'super_admin' && 'Super Admin'}
                        {role === 'branch_admin' && 'Branch Admin'}
                        {role === 'customer' && 'My'}
                        {' '}Dashboard
                    </h1>
                    <p className="text-sm text-muted-foreground">Welcome to ChammanBiryani admin panel.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                    {stats.map((s) => (
                        <div key={s.label} className="rounded-xl border bg-card p-5 shadow-sm">
                            <div className="text-xs uppercase tracking-wide text-muted-foreground">{s.label}</div>
                            <div className="mt-2 text-2xl font-bold">{s.value}</div>
                        </div>
                    ))}
                </div>

                <div className="rounded-xl border bg-card p-5">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="font-semibold">Recent Orders</h2>
                        {(role === 'super_admin' || role === 'branch_admin') ? (
                            <Link href="/admin/orders" className="text-sm text-amber-700 hover:underline">View all</Link>
                        ) : (
                            <Link href="/orders" className="text-sm text-amber-700 hover:underline">View all</Link>
                        )}
                    </div>
                    {recentOrders.length === 0 ? (
                        <p className="py-6 text-center text-sm text-muted-foreground">No orders yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr>
                                        <th className="pb-2">Order #</th>
                                        {role !== 'customer' && <th className="pb-2">Customer</th>}
                                        {role === 'super_admin' && <th className="pb-2">Branch</th>}
                                        {role === 'customer' && <th className="pb-2">Branch</th>}
                                        <th className="pb-2">Status</th>
                                        <th className="pb-2">Total</th>
                                        <th className="pb-2">Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentOrders.map((o) => (
                                        <tr key={o.id} className="border-t">
                                            <td className="py-2 font-mono text-xs">{o.order_number}</td>
                                            {role !== 'customer' && <td className="py-2">{o.user?.name ?? '—'}</td>}
                                            {(role === 'super_admin' || role === 'customer') && <td className="py-2">{o.branch?.name}</td>}
                                            <td className="py-2 capitalize">{o.status.replace(/_/g, ' ')}</td>
                                            <td className="py-2 font-semibold">Rs {Number(o.total).toFixed(0)}</td>
                                            <td className="py-2 text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
