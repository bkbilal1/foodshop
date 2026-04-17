import AppLayout from '@/layouts/app-layout';
import { type Branch, type BreadcrumbItem, type Category, type Product } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products', href: '/admin/products' },
];

interface Props {
    product: Product | null;
    branches: Branch[];
    categories: Category[];
    lockedBranchId: number | null;
}

const inputCls =
    'w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/20 disabled:cursor-not-allowed disabled:opacity-60';

export default function ProductForm({ product, branches, categories, lockedBranchId }: Props) {
    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: product?.branch_id ?? lockedBranchId ?? branches[0]?.id ?? null,
        category_id: product?.category_id ?? null as number | null,
        name: product?.name || '',
        description: product?.description || '',
        price: product ? Number(product.price) : 0,
        discount_price: product?.discount_price ? Number(product.discount_price) : null as number | null,
        image: product?.image || '',
        is_featured: product?.is_featured ?? false,
        is_active: product?.is_active ?? true,
        stock: product?.stock ?? 0,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (product) put(route('admin.products.update', product.id));
        else post(route('admin.products.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={product ? 'Edit Product' : 'New Product'} />
            <div className="mx-auto w-full max-w-3xl p-4">
                <h1 className="font-serif text-2xl font-bold">{product ? 'Edit Product' : 'New Product'}</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    {product ? 'Update this menu item.' : 'Add a new menu item to your branch.'}
                </p>

                <form onSubmit={submit} className="mt-6 space-y-5 rounded-xl border bg-card p-6 shadow-sm">
                    <div className="grid gap-5 md:grid-cols-2">
                        <Field label="Branch" error={errors.branch_id} required>
                            <select
                                className={inputCls}
                                value={data.branch_id ?? ''}
                                onChange={(e) => setData('branch_id', e.target.value ? Number(e.target.value) : null)}
                                disabled={!!lockedBranchId}
                                required
                            >
                                <option value="">Select branch...</option>
                                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                            {lockedBranchId && (
                                <p className="mt-1 text-xs text-muted-foreground">Locked to your branch.</p>
                            )}
                        </Field>
                        <Field label="Category" error={errors.category_id}>
                            <select
                                className={inputCls}
                                value={data.category_id ?? ''}
                                onChange={(e) => setData('category_id', e.target.value ? Number(e.target.value) : null)}
                            >
                                <option value="">Uncategorised</option>
                                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </Field>
                    </div>

                    <Field label="Name" error={errors.name} required>
                        <input
                            className={inputCls}
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="e.g. Chicken Biryani"
                            required
                        />
                    </Field>

                    <Field label="Description" error={errors.description}>
                        <textarea
                            className={`${inputCls} min-h-24`}
                            value={data.description ?? ''}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="Describe the dish — ingredients, taste, what makes it special."
                        />
                    </Field>

                    <div className="grid gap-5 md:grid-cols-3">
                        <Field label="Price (Rs)" error={errors.price} required>
                            <input
                                type="number"
                                min={0}
                                step="0.01"
                                className={inputCls}
                                value={data.price}
                                onChange={(e) => setData('price', Number(e.target.value))}
                                required
                            />
                        </Field>
                        <Field label="Discount Price (Rs)" error={errors.discount_price}>
                            <input
                                type="number"
                                min={0}
                                step="0.01"
                                className={inputCls}
                                value={data.discount_price ?? ''}
                                onChange={(e) => setData('discount_price', e.target.value ? Number(e.target.value) : null)}
                                placeholder="Optional"
                            />
                        </Field>
                        <Field label="Stock" error={errors.stock} required>
                            <input
                                type="number"
                                min={0}
                                className={inputCls}
                                value={data.stock}
                                onChange={(e) => setData('stock', Number(e.target.value))}
                                required
                            />
                        </Field>
                    </div>

                    <Field label="Image URL" error={errors.image}>
                        <input
                            className={inputCls}
                            value={data.image ?? ''}
                            onChange={(e) => setData('image', e.target.value)}
                            placeholder="https://example.com/photo.jpg"
                        />
                        {data.image && (
                            <div className="mt-2 size-32 overflow-hidden rounded-md border bg-muted">
                                <img
                                    src={data.image}
                                    alt="preview"
                                    className="size-full object-cover"
                                    onError={(e) => ((e.currentTarget.style.display = 'none'))}
                                />
                            </div>
                        )}
                    </Field>

                    <div className="flex flex-wrap gap-6 border-t pt-4 text-sm">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                className="size-4 accent-amber-600"
                                checked={data.is_featured}
                                onChange={(e) => setData('is_featured', e.target.checked)}
                            />
                            Featured on home page
                        </label>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                className="size-4 accent-amber-600"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                            />
                            Active (visible to customers)
                        </label>
                    </div>

                    <div className="flex gap-2 border-t pt-4">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60"
                        >
                            {processing ? 'Saving...' : product ? 'Update' : 'Create'}
                        </button>
                        <Link
                            href={route('admin.products.index')}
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
