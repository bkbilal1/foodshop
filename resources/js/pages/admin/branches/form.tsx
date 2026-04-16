import AppLayout from '@/layouts/app-layout';
import { type Branch, type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Branches', href: '/admin/branches' },
];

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

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border bg-card p-6">
                    <Field label="Name" error={errors.name}>
                        <input className="input" value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                    </Field>
                    <Field label="City" error={errors.city}>
                        <input className="input" value={data.city ?? ''} onChange={(e) => setData('city', e.target.value)} />
                    </Field>
                    <Field label="Address" error={errors.address}>
                        <input className="input" value={data.address ?? ''} onChange={(e) => setData('address', e.target.value)} />
                    </Field>
                    <Field label="Phone" error={errors.phone}>
                        <input className="input" value={data.phone ?? ''} onChange={(e) => setData('phone', e.target.value)} />
                    </Field>
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} />
                        Active (visible to customers)
                    </label>

                    <div className="flex gap-2 pt-2">
                        <button type="submit" disabled={processing} className="rounded-md bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60">
                            {branch ? 'Update' : 'Create'}
                        </button>
                        <Link href={route('admin.branches.index')} className="rounded-md border px-5 py-2 text-sm">Cancel</Link>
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
