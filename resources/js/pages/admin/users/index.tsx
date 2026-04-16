import AppLayout from '@/layouts/app-layout';
import { type Branch, type BreadcrumbItem, type User } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';

interface UserRow extends User {
    branch: Branch | null;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Users', href: '/admin/users' },
];

export default function UsersIndex({ users }: { users: UserRow[] }) {
    const remove = (id: number) => {
        if (confirm('Delete this user?')) router.delete(route('admin.users.destroy', id));
    };

    const roleBadge = (role: string) => {
        const map: Record<string, string> = {
            super_admin: 'bg-rose-100 text-rose-800',
            branch_admin: 'bg-amber-100 text-amber-800',
            customer: 'bg-stone-100 text-stone-700',
        };
        return <span className={`rounded-full px-2 py-0.5 text-xs ${map[role] ?? ''}`}>{role.replace('_', ' ')}</span>;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Users" />
            <div className="flex flex-col gap-6 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="font-serif text-2xl font-bold">Users</h1>
                    <Link href={route('admin.users.create')} className="inline-flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700">
                        <Plus className="size-4" /> New User
                    </Link>
                </div>

                <div className="overflow-hidden rounded-xl border bg-card">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                            <tr>
                                <th className="p-3">Name</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Role</th>
                                <th className="p-3">Branch</th>
                                <th className="p-3">Phone</th>
                                <th className="p-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u.id} className="border-t">
                                    <td className="p-3 font-medium">{u.name}</td>
                                    <td className="p-3">{u.email}</td>
                                    <td className="p-3 capitalize">{roleBadge(u.role)}</td>
                                    <td className="p-3">{u.branch?.name ?? '—'}</td>
                                    <td className="p-3">{u.phone ?? '—'}</td>
                                    <td className="p-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Link href={route('admin.users.edit', u.id)} className="rounded-md p-2 hover:bg-muted"><Pencil className="size-4" /></Link>
                                            <button onClick={() => remove(u.id)} className="rounded-md p-2 text-rose-600 hover:bg-rose-50"><Trash2 className="size-4" /></button>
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
