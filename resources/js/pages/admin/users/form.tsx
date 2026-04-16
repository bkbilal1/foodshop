import AppLayout from '@/layouts/app-layout';
import { type Branch, type BreadcrumbItem, type User, type UserRole } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Users', href: '/admin/users' },
];

interface Props {
    user: User | null;
    branches: Branch[];
}

export default function UserForm({ user, branches }: Props) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: user?.name || '',
        email: user?.email || '',
        password: '',
        role: (user?.role || 'customer') as UserRole,
        branch_id: user?.branch_id ?? null as number | null,
        phone: user?.phone || '',
        address: user?.address || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (user) put(route('admin.users.update', user.id));
        else post(route('admin.users.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={user ? 'Edit User' : 'New User'} />
            <div className="mx-auto w-full max-w-2xl p-4">
                <h1 className="font-serif text-2xl font-bold">{user ? 'Edit User' : 'New User'}</h1>

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border bg-card p-6">
                    <Field label="Name" error={errors.name}>
                        <input className="input" value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                    </Field>
                    <Field label="Email" error={errors.email}>
                        <input type="email" className="input" value={data.email} onChange={(e) => setData('email', e.target.value)} required />
                    </Field>
                    <Field label={user ? 'New Password (leave blank to keep)' : 'Password'} error={errors.password}>
                        <input type="password" className="input" value={data.password} onChange={(e) => setData('password', e.target.value)} {...(!user && { required: true })} />
                    </Field>
                    <Field label="Role" error={errors.role}>
                        <select className="input" value={data.role} onChange={(e) => setData('role', e.target.value as UserRole)}>
                            <option value="customer">Customer</option>
                            <option value="branch_admin">Branch Admin</option>
                            <option value="super_admin">Super Admin</option>
                        </select>
                    </Field>
                    {data.role === 'branch_admin' && (
                        <Field label="Branch" error={errors.branch_id}>
                            <select className="input" value={data.branch_id ?? ''} onChange={(e) => setData('branch_id', e.target.value ? Number(e.target.value) : null)} required>
                                <option value="">Select branch...</option>
                                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                        </Field>
                    )}
                    <Field label="Phone" error={errors.phone}>
                        <input className="input" value={data.phone ?? ''} onChange={(e) => setData('phone', e.target.value)} />
                    </Field>
                    <Field label="Address" error={errors.address}>
                        <input className="input" value={data.address ?? ''} onChange={(e) => setData('address', e.target.value)} />
                    </Field>

                    <div className="flex gap-2 pt-2">
                        <button type="submit" disabled={processing} className="rounded-md bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60">
                            {user ? 'Update' : 'Create'}
                        </button>
                        <Link href={route('admin.users.index')} className="rounded-md border px-5 py-2 text-sm">Cancel</Link>
                    </div>
                </form>
            </div>
            <style>{`.input{width:100%;border:1px solid hsl(var(--border));border-radius:.375rem;padding:.5rem .75rem;font-size:.875rem;background:hsl(var(--background))}.input:focus{outline:none;border-color:#d97706}`}</style>
        </AppLayout>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <div>
            <label className="mb-1 block text-xs font-medium">{label}</label>
            {children}
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
    );
}
