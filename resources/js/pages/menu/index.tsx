import ProductCard from '@/components/product-card';
import PublicLayout from '@/layouts/public-layout';
import { type Branch, type Category, type Product } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface CategoryCard {
    id: number;
    slug: string;
    name: string;
    image: string | null;
    product_count: number;
    sample_product_id: number | null;
    starting_price: number | null;
}

interface Props {
    products: Product[];
    categoryCards: CategoryCard[];
    categories: Category[];
    branches: Branch[];
    filters: { branch: number; category: string; q: string };
}

export default function MenuIndex({ products, categoryCards, categories, branches, filters }: Props) {
    const [q, setQ] = useState(filters.q || '');
    const isDefault = !filters.category && !filters.q;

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

                {/* Default view: category cards */}
                {isDefault ? (
                    <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {categoryCards.map((c) => {
                            // If the category has only one product, link straight to it.
                            const href =
                                c.product_count > 1
                                    ? route('menu.index', { category: c.slug })
                                    : c.sample_product_id
                                        ? route('products.show', c.sample_product_id)
                                        : route('menu.index', { category: c.slug });

                            return (
                                <Link
                                    key={c.id}
                                    href={href}
                                    className="group relative flex aspect-[4/5] flex-col overflow-hidden rounded-2xl text-white shadow-xl ring-1 ring-stone-800"
                                >
                                    {c.image ? (
                                        <img
                                            src={c.image}
                                            alt={c.name}
                                            className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="absolute inset-0 bg-stone-800" />
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/15" />

                                    <div className="relative z-10 mt-auto flex flex-col gap-1 p-5">
                                        <span className="text-xs uppercase tracking-widest text-amber-300">Category</span>
                                        <h3 className="font-serif text-3xl font-bold drop-shadow-md">{c.name}</h3>
                                        <p className="text-sm text-stone-200">
                                            {c.product_count} option{c.product_count > 1 ? 's' : ''}
                                            {c.starting_price !== null && c.product_count > 1 && (
                                                <> · from Rs {c.starting_price.toFixed(0)}</>
                                            )}
                                        </p>
                                        <span className="mt-3 inline-flex w-fit rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold shadow-md transition group-hover:bg-amber-700">
                                            {c.product_count > 1 ? 'View all' : 'View'} →
                                        </span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    /* Filtered view: product cards */
                    <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
                        {products.map((p) => (
                            <ProductCard key={p.id} product={p} onAdd={() => addToCart(p.id)} />
                        ))}
                    </div>
                )}

                {!isDefault && products.length === 0 && (
                    <div className="mt-12 rounded-xl bg-white p-10 text-center text-stone-500 ring-1 ring-stone-200">
                        No products match your filters. <Link href={route('menu.index')} className="text-amber-700 underline">Reset</Link>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
