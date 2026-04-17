import AppLayout from '@/layouts/app-layout';
import { type Branch, type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Branches', href: '/admin/branches' },
];

const inputCls =
    'w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/20';

export default function BranchForm({ branch }: { branch: Branch | null }) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: branch?.name || '',
        city: branch?.city || '',
        address: branch?.address || '',
        phone: branch?.phone || '',
        is_active: branch?.is_active ?? true,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (branch) put(route('admin.branches.update', branch.id));
        else post(route('admin.branches.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={branch ? 'Edit Branch' : 'New Branch'} />
            <div className="mx-auto w-full max-w-2xl p-4">
                <h1 className="font-serif text-2xl font-bold">{branch ? 'Edit Branch' : 'New Branch'}</h1>

                <form onSubmit={submit} className="mt-6 space-y-5 rounded-xl border bg-card p-6 shadow-sm">
                    <Field label="Name" error={errors.name} required>
                        <input
                            className={inputCls}
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="ChammanBiryani — Branch Name"
                            required
                        />
                    </Field>
                    <Field label="City" error={errors.city}>
                        <input
                            className={inputCls}
                            value={data.city ?? ''}
                            onChange={(e) => setData('city', e.target.value)}
                            placeholder="e.g. Islamabad"
                        />
                    </Field>
                    <Field label="Address" error={errors.address}>
                        <input
                            className={inputCls}
                            value={data.address ?? ''}
                            onChange={(e) => setData('address', e.target.value)}
                            placeholder="Street, area, city"
                        />
                    </Field>
                    <Field label="Phone" error={errors.phone}>
                        <input
                            className={inputCls}
                            value={data.phone ?? ''}
                            onChange={(e) => setData('phone', e.target.value)}
                            placeholder="0995-XXXXXXX"
                        />
                    </Field>

                    <label className="flex items-center gap-2 border-t pt-4 text-sm">
                        <input
                            type="checkbox"
                            className="size-4 accent-amber-600"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                        />
                        Active (visible to customers)
                    </label>

                    <div className="flex gap-2 border-t pt-4">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60"
                        >
                            {processing ? 'Saving...' : branch ? 'Update' : 'Create'}
                        </button>
                        <Link
                            href={route('admin.branches.index')}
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
