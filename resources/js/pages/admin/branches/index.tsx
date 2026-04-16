import AppLayout from '@/layouts/app-layout';
import { type Branch, type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';

interface BranchRow extends Branch {
    admins_count: number;
    products_count: number;
    orders_count: number;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Branches', href: '/admin/branches' },
];

export default function BranchesIndex({ branches }: { branches: BranchRow[] }) {
    const remove = (id: number) => {
        if (confirm('Delete this branch? Products and orders will be removed.')) {
            router.delete(route('admin.branches.destroy', id));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Branches" />
            <div className="flex flex-col gap-6 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="font-serif text-2xl font-bold">Branches</h1>
                    <Link href={route('admin.branches.create')} className="inline-flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700">
                        <Plus className="size-4" /> New Branch
                    </Link>
                </div>

                <div className="overflow-hidden rounded-xl border bg-card">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                            <tr>
                                <th className="p-3">Name</th>
                                <th className="p-3">City</th>
                                <th className="p-3">Phone</th>
                                <th className="p-3">Admins</th>
                                <th className="p-3">Products</th>
                                <th className="p-3">Orders</th>
                                <th className="p-3">Status</th>
                                <th className="p-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {branches.map((b) => (
                                <tr key={b.id} className="border-t">
                                    <td className="p-3 font-medium">{b.name}</td>
                                    <td className="p-3">{b.city}</td>
                                    <td className="p-3">{b.phone}</td>
                                    <td className="p-3">{b.admins_count}</td>
                                    <td className="p-3">{b.products_count}</td>
                                    <td className="p-3">{b.orders_count}</td>
                                    <td className="p-3">
                                        <span className={`rounded-full px-2 py-0.5 text-xs ${b.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'}`}>
                                            {b.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="p-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Link href={route('admin.branches.edit', b.id)} className="rounded-md p-2 hover:bg-muted"><Pencil className="size-4" /></Link>
                                            <button onClick={() => remove(b.id)} className="rounded-md p-2 text-rose-600 hover:bg-rose-50"><Trash2 className="size-4" /></button>
                                        </div>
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
