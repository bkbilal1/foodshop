import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Product } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Building2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products', href: '/admin/products' },
];

export default function ProductsIndex({ products }: { products: Product[] }) {
    const remove = (id: number) => {
        if (confirm('Delete this product?')) router.delete(route('admin.products.destroy', id));
    };

    // Group products by branch_id, preserving the order they came in.
    const grouped = useMemo(() => {
        const map = new Map<number, { branchName: string; items: Product[] }>();
        products.forEach((p) => {
            const id = p.branch_id;
            const branchName = p.branch?.name ?? 'Unassigned';
            if (!map.has(id)) map.set(id, { branchName, items: [] });
            map.get(id)!.items.push(p);
        });
        return Array.from(map.entries()).map(([branchId, group]) => ({ branchId, ...group }));
    }, [products]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />
            <div className="flex flex-col gap-6 p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="font-serif text-2xl font-bold">Products</h1>
                        <p className="text-sm text-muted-foreground">
                            {grouped.length > 0
                                ? `${products.length} item${products.length > 1 ? 's' : ''} across ${grouped.length} branch${grouped.length > 1 ? 'es' : ''}`
                                : 'No products yet.'}
                        </p>
                    </div>
                    <Link
                        href={route('admin.products.create')}
                        className="inline-flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
                    >
                        <Plus className="size-4" /> New Product
                    </Link>
                </div>

                {grouped.length === 0 && (
                    <div className="rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground">
                        No products yet. Click <strong>New Product</strong> to add one.
                    </div>
                )}

                {grouped.map((group) => (
                    <section key={group.branchId} className="overflow-hidden rounded-xl border bg-card shadow-sm">
                        <header className="flex items-center justify-between gap-3 border-b bg-muted/40 px-5 py-3">
                            <div className="flex items-center gap-2">
                                <Building2 className="size-4 text-amber-700" />
                                <h2 className="font-semibold">{group.branchName}</h2>
                                <span className="rounded-full bg-stone-200 px-2 py-0.5 text-xs text-stone-700">
                                    {group.items.length} item{group.items.length > 1 ? 's' : ''}
                                </span>
                            </div>
                        </header>

                        <table className="w-full text-sm">
                            <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="p-3"></th>
                                    <th className="p-3">Name</th>
                                    <th className="p-3">Category</th>
                                    <th className="p-3">Price</th>
                                    <th className="p-3">Stock</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {group.items.map((p) => (
                                    <tr key={p.id} className="border-t">
                                        <td className="p-3">
                                            <div className="size-12 overflow-hidden rounded-md bg-muted">
                                                {p.image && <img src={p.image} alt={p.name} className="size-full object-cover" />}
                                            </div>
                                        </td>
                                        <td className="p-3 font-medium">
                                            {p.name}
                                            {p.is_featured && (
                                                <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">Featured</span>
                                            )}
                                        </td>
                                        <td className="p-3">{p.category?.name ?? '—'}</td>
                                        <td className="p-3">
                                            Rs {Number(p.discount_price ?? p.price).toFixed(0)}
                                            {p.discount_price && (
                                                <span className="ml-1 text-xs text-stone-400 line-through">
                                                    Rs {Number(p.price).toFixed(0)}
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-3">{p.stock}</td>
                                        <td className="p-3">
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-xs ${
                                                    p.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                                                }`}
                                            >
                                                {p.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="p-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Link
                                                    href={route('admin.products.edit', p.id)}
                                                    className="rounded-md p-2 hover:bg-muted"
                                                    aria-label="Edit"
                                                >
                                                    <Pencil className="size-4" />
                                                </Link>
                                                <button
                                                    onClick={() => remove(p.id)}
                                                    className="rounded-md p-2 text-rose-600 hover:bg-rose-50"
                                                    aria-label="Delete"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                ))}
            </div>
        </AppLayout>
    );
}
