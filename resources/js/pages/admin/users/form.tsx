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

const inputCls =
    'w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/20';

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

                <form onSubmit={submit} className="mt-6 space-y-5 rounded-xl border bg-card p-6 shadow-sm">
                    <Field label="Name" error={errors.name} required>
                        <input
                            className={inputCls}
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Full name"
                            required
                        />
                    </Field>
                    <Field label="Email" error={errors.email} required>
                        <input
                            type="email"
                            className={inputCls}
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="user@example.com"
                            required
                        />
                    </Field>
                    <Field
                        label={user ? 'New Password (leave blank to keep current)' : 'Password'}
                        error={errors.password}
                        required={!user}
                    >
                        <input
                            type="password"
                            className={inputCls}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder={user ? 'Leave blank to keep current password' : 'At least 6 characters'}
                            {...(!user && { required: true })}
                        />
                    </Field>
                    <Field label="Role" error={errors.role} required>
                        <select
                            className={inputCls}
                            value={data.role}
                            onChange={(e) => setData('role', e.target.value as UserRole)}
                        >
                            <option value="customer">Customer</option>
                            <option value="branch_admin">Branch Admin</option>
                            <option value="super_admin">Super Admin</option>
                        </select>
                    </Field>
                    {data.role === 'branch_admin' && (
                        <Field label="Branch" error={errors.branch_id} required>
                            <select
                                className={inputCls}
                                value={data.branch_id ?? ''}
                                onChange={(e) => setData('branch_id', e.target.value ? Number(e.target.value) : null)}
                                required
                            >
                                <option value="">Select branch...</option>
                                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                        </Field>
                    )}
                    <Field label="Phone" error={errors.phone}>
                        <input
                            className={inputCls}
                            value={data.phone ?? ''}
                            onChange={(e) => setData('phone', e.target.value)}
                            placeholder="0300-XXXXXXX"
                        />
                    </Field>
                    <Field label="Address" error={errors.address}>
                        <input
                            className={inputCls}
                            value={data.address ?? ''}
                            onChange={(e) => setData('address', e.target.value)}
                        />
                    </Field>

                    <div className="flex gap-2 border-t pt-4">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60"
                        >
                            {processing ? 'Saving...' : user ? 'Update' : 'Create'}
                        </button>
                        <Link
                            href={route('admin.users.index')}
                            className="rounded-md border px-5 py-2 text-sm hover:bg-muted"
                        >
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

function Field({
    label,
    error,
    required,
    children,
}: {
    label: string;
    error?: string;
    required?: boolean;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium">
                {label} {required && <span className="text-rose-600">*</span>}
            </label>
            {children}
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
    );
}
