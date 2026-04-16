import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Product } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products', href: '/admin/products' },
];

export default function ProductsIndex({ products }: { products: Product[] }) {
    const remove = (id: number) => {
        if (confirm('Delete this product?')) router.delete(route('admin.products.destroy', id));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />
            <div className="flex flex-col gap-6 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="font-serif text-2xl font-bold">Products</h1>
                    <Link href={route('admin.products.create')} className="inline-flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700">
                        <Plus className="size-4" /> New Product
                    </Link>
                </div>

                <div className="overflow-hidden rounded-xl border bg-card">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                            <tr>
                                <th className="p-3"></th>
                                <th className="p-3">Name</th>
                                <th className="p-3">Branch</th>
                                <th className="p-3">Category</th>
                                <th className="p-3">Price</th>
                                <th className="p-3">Stock</th>
                                <th className="p-3">Status</th>
                                <th className="p-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((p) => (
                                <tr key={p.id} className="border-t">
                                    <td className="p-3">
                                        <div className="size-12 overflow-hidden rounded-md bg-muted">
                                            {p.image && <img src={p.image} alt={p.name} className="size-full object-cover" />}
                                        </div>
                                    </td>
                                    <td className="p-3 font-medium">{p.name} {p.is_featured && <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">Featured</span>}</td>
                                    <td className="p-3">{p.branch?.name}</td>
                                    <td className="p-3">{p.category?.name ?? '—'}</td>
                                    <td className="p-3">
                                        Rs {Number(p.discount_price ?? p.price).toFixed(0)}
                                        {p.discount_price && <span className="ml-1 text-xs text-stone-400 line-through">Rs {Number(p.price).toFixed(0)}</span>}
                                    </td>
                                    <td className="p-3">{p.stock}</td>
                                    <td className="p-3">
                                        <span className={`rounded-full px-2 py-0.5 text-xs ${p.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'}`}>
                                            {p.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="p-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Link href={route('admin.products.edit', p.id)} className="rounded-md p-2 hover:bg-muted"><Pencil className="size-4" /></Link>
                                            <button onClick={() => remove(p.id)} className="rounded-md p-2 text-rose-600 hover:bg-rose-50"><Trash2 className="size-4" /></button>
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
