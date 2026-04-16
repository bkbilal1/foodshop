import PublicLayout from '@/layouts/public-layout';
import { type Branch, type Category, type Product } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface Props {
    products: Product[];
    categories: Category[];
    branches: Branch[];
    filters: { branch: number; category: string; q: string };
}

export default function MenuIndex({ products, categories, branches, filters }: Props) {
    const [q, setQ] = useState(filters.q || '');

    const apply = (next: Partial<Props['filters']>) => {
        router.get(route('menu.index'), { ...filters, ...next }, { preserveState: true, preserveScroll: true });
    };

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        apply({ q });
    };

    const addToCart = (id: number) => {
        router.post(route('cart.add'), { product_id: id, quantity: 1 }, { preserveScroll: true });
    };

    return (
        <PublicLayout>
            <Head title="Menu — ChammanBiryani" />
            <div className="mx-auto max-w-7xl px-4 py-10">
                <h1 className="font-serif text-4xl font-bold">Our Menu</h1>
                <p className="mt-2 text-stone-600">Hand-crafted dishes, fresh from our tandoor.</p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <select
                        value={filters.branch}
                        onChange={(e) => apply({ branch: Number(e.target.value), category: '' })}
                        className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                    >
                        {branches.map((b) => (
                            <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                    </select>

                    <form onSubmit={submitSearch} className="ml-auto flex items-center gap-2">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
                            <input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Search dishes..."
                                className="rounded-md border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
                            />
                        </div>
                        <button type="submit" className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700">Search</button>
                    </form>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                    <button
                        onClick={() => apply({ category: '' })}
                        className={`rounded-full border px-4 py-1.5 text-sm ${!filters.category ? 'border-amber-600 bg-amber-600 text-white' : 'border-stone-300 bg-white hover:border-amber-600'}`}
                    >
                        All
                    </button>
                    {categories.map((c) => (
                        <button
                            key={c.id}
                            onClick={() => apply({ category: c.slug })}
                            className={`rounded-full border px-4 py-1.5 text-sm ${filters.category === c.slug ? 'border-amber-600 bg-amber-600 text-white' : 'border-stone-300 bg-white hover:border-amber-600'}`}
                        >
                            {c.name}
                        </button>
                    ))}
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {products.map((p) => {
                        const hasDiscount = p.discount_price !== null;
                        return (
                            <div key={p.id} className="group overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-stone-200 transition hover:shadow-lg">
                                <div className="relative aspect-square overflow-hidden bg-stone-100">
                                    {p.image && (
                                        <img src={p.image} alt={p.name} className="size-full object-cover transition duration-500 group-hover:scale-110" />
                                    )}
                                    {hasDiscount && (
                                        <span className="absolute left-3 top-3 rounded-full bg-amber-600 px-2.5 py-1 text-[10px] font-bold uppercase text-white">Sale</span>
                                    )}
                                </div>
                                <div className="p-3">
                                    <div className="text-[10px] uppercase tracking-wide text-stone-500">{p.category?.name}</div>
                                    <h3 className="truncate text-sm font-semibold">{p.name}</h3>
                                    <p className="mt-1 line-clamp-2 text-xs text-stone-500">{p.description}</p>
                                    <div className="mt-2 flex items-baseline gap-2">
                                        <span className="font-bold text-amber-700">Rs {Number(p.discount_price ?? p.price).toFixed(0)}</span>
                                        {hasDiscount && (
                                            <span className="text-xs text-stone-400 line-through">Rs {Number(p.price).toFixed(0)}</span>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => addToCart(p.id)}
                                        className="mt-3 w-full rounded-md bg-stone-900 py-2 text-xs font-medium text-white hover:bg-amber-700"
                                    >
                                        Add to Cart
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {products.length === 0 && (
                    <div className="mt-12 rounded-xl bg-white p-10 text-center text-stone-500 ring-1 ring-stone-200">
                        No products match your filters. <Link href={route('menu.index')} className="text-amber-700 underline">Reset</Link>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
