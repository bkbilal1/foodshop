import ProductCard from '@/components/product-card';
import PublicLayout from '@/layouts/public-layout';
import { type Product } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft, Minus, Plus, ShoppingCart, X, Zap } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

type Portion = 'single' | 'double';

interface Props {
    product: Product;
    drinks: Product[];
    raita: Product[];
    related: Product[];
}

interface DrinkGroup {
    base: string;
    image: string | null;
    variants: { id: number; size: string; price: number }[];
}

export default function ProductShow({ product, drinks, raita, related }: Props) {
    const [portion, setPortion] = useState<Portion>('single');
    const [submitting, setSubmitting] = useState<'cart' | 'buy' | null>(null);

    const price = Number(product.discount_price ?? product.price);
    const hasDiscount = product.discount_price !== null;
    const quantity = portion === 'double' ? 2 : 1;

    // Group drinks by base name (e.g., "Pepsi - 1 L" → base "Pepsi", size "1 L").
    const drinkGroups = useMemo<DrinkGroup[]>(() => {
        const groups = new Map<string, DrinkGroup>();
        drinks.forEach((d) => {
            const [base, size] = d.name.includes(' - ') ? d.name.split(' - ') : [d.name, 'Regular'];
            const entry = groups.get(base) ?? { base, image: d.image, variants: [] };
            entry.variants.push({
                id: d.id,
                size: size.trim(),
                price: Number(d.discount_price ?? d.price),
            });
            groups.set(base, entry);
        });
        // Sort variant lists by price ascending so smaller comes first
        return Array.from(groups.values()).map((g) => ({
            ...g,
            variants: g.variants.sort((a, b) => a.price - b.price),
        }));
    }, [drinks]);

    // Drinks the user has explicitly added — keyed by base name.
    const [addedDrinks, setAddedDrinks] = useState<Record<string, { variantId: number; qty: number }>>({});

    // Raita the user has explicitly added — keyed by raita product id.
    const [addedRaita, setAddedRaita] = useState<Record<number, number>>({});

    // Lookups for price calculation.
    const drinkPriceById = useMemo(() => {
        const m = new Map<number, number>();
        drinks.forEach((d) => m.set(d.id, Number(d.discount_price ?? d.price)));
        return m;
    }, [drinks]);

    const raitaPriceById = useMemo(() => {
        const m = new Map<number, number>();
        raita.forEach((r) => m.set(r.id, Number(r.discount_price ?? r.price)));
        return m;
    }, [raita]);

    // Build the addons payload for the backend.
    const addonsPayload = useMemo(() => {
        const items: { product_id: number; quantity: number }[] = [];
        Object.values(addedDrinks).forEach((sel) => {
            if (sel.qty > 0) items.push({ product_id: sel.variantId, quantity: sel.qty });
        });
        Object.entries(addedRaita).forEach(([id, qty]) => {
            if (qty > 0) items.push({ product_id: Number(id), quantity: qty });
        });
        return items;
    }, [addedDrinks, addedRaita]);

    const addonsTotal = addonsPayload.reduce((sum, a) => {
        const p = drinkPriceById.get(a.product_id) ?? raitaPriceById.get(a.product_id) ?? 0;
        return sum + p * a.quantity;
    }, 0);

    const total = price * quantity + addonsTotal;

    const addDrink = (base: string) => {
        const group = drinkGroups.find((g) => g.base === base);
        if (!group || !group.variants[0]) return;
        setAddedDrinks((s) => ({ ...s, [base]: { variantId: group.variants[0].id, qty: 1 } }));
    };
    const removeDrink = (base: string) => {
        setAddedDrinks((s) => {
            const next = { ...s };
            delete next[base];
            return next;
        });
    };
    const setDrinkVariant = (base: string, variantId: number) => {
        setAddedDrinks((s) => ({ ...s, [base]: { ...s[base], variantId } }));
    };
    const setDrinkQty = (base: string, qty: number) => {
        setAddedDrinks((s) => ({ ...s, [base]: { ...s[base], qty: Math.max(1, Math.min(50, qty)) } }));
    };

    const addRaita = (id: number) => setAddedRaita((s) => ({ ...s, [id]: 1 }));
    const removeRaita = (id: number) => setAddedRaita((s) => {
        const next = { ...s };
        delete next[id];
        return next;
    });
    const setRaitaQty = (id: number, qty: number) => {
        setAddedRaita((s) => ({ ...s, [id]: Math.max(1, Math.min(50, qty)) }));
    };

    const availableDrinkBases = drinkGroups.filter((g) => !(g.base in addedDrinks)).map((g) => g.base);
    const availableRaita = raita.filter((r) => !(r.id in addedRaita));

    const submit = (proceed: boolean) => {
        setSubmitting(proceed ? 'buy' : 'cart');
        router.post(
            route('cart.bundle'),
            {
                product_id: product.id,
                quantity,
                addons: addonsPayload,
                proceed,
            },
            {
                preserveScroll: !proceed,
                onFinish: () => setSubmitting(null),
            },
        );
    };

    return (
        <PublicLayout>
            <Head title={`${product.name} — ChammanBiryani`} />

            <div className="mx-auto max-w-6xl px-4 py-8">
                <Link
                    href={route('menu.index')}
                    className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-amber-700"
                >
                    <ChevronLeft className="size-4" /> Back to menu
                </Link>

                <div className="mt-4 grid gap-8 lg:grid-cols-2">
                    {/* Image — fills the entire container */}
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-stone-900">
                        {product.image ? (
                            <img
                                src={product.image}
                                alt={product.name}
                                className="absolute inset-0 size-full object-cover transition duration-700 hover:scale-105"
                            />
                        ) : (
                            <div className="absolute inset-0 bg-stone-800" />
                        )}
                        {hasDiscount && (
                            <span className="absolute left-4 top-4 z-10 rounded-full bg-amber-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-lg">
                                Sale
                            </span>
                        )}
                    </div>

                    {/* Details */}
                    <div className="flex flex-col">
                        <p className="text-xs uppercase tracking-widest text-amber-700">{product.category?.name}</p>
                        <h1 className="mt-1 font-serif text-3xl font-bold md:text-4xl">{product.name}</h1>

                        <div className="mt-3 flex items-baseline gap-3">
                            <span className="text-3xl font-bold text-amber-700">Rs {price.toFixed(0)}</span>
                            {hasDiscount && (
                                <span className="text-lg text-stone-400 line-through">Rs {Number(product.price).toFixed(0)}</span>
                            )}
                        </div>

                        {product.description && (
                            <p className="mt-4 text-stone-600">{product.description}</p>
                        )}

                        <p className="mt-3 text-xs text-stone-500">
                            From <span className="font-medium text-stone-700">{product.branch?.name}</span>
                        </p>

                        {/* Quantity — Single or Double */}
                        <div className="mt-6">
                            <h3 className="mb-2 text-sm font-semibold">Quantity</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <PortionButton
                                    active={portion === 'single'}
                                    onClick={() => setPortion('single')}
                                    label="Single"
                                    sub="1 plate"
                                    price={price}
                                />
                                <PortionButton
                                    active={portion === 'double'}
                                    onClick={() => setPortion('double')}
                                    label="Double"
                                    sub="2 plates"
                                    price={price * 2}
                                />
                            </div>
                        </div>

                        {/* Drinks — picker reveals dropdown of drink options */}
                        {drinkGroups.length > 0 && (
                            <div className="mt-6">
                                <h3 className="mb-2 text-sm font-semibold">
                                    Add Drinks <span className="ml-1 text-xs font-normal text-stone-500">(optional)</span>
                                </h3>

                                <div className="space-y-2">
                                    {Object.entries(addedDrinks).map(([base, sel]) => {
                                        const group = drinkGroups.find((g) => g.base === base);
                                        if (!group) return null;
                                        const currentVariant = group.variants.find((v) => v.id === sel.variantId) ?? group.variants[0];
                                        return (
                                            <div
                                                key={base}
                                                className="rounded-lg border-2 border-amber-600 bg-amber-50 p-3 ring-2 ring-amber-600/10"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="size-12 flex-shrink-0 overflow-hidden rounded-md bg-stone-100">
                                                        {group.image && <img src={group.image} alt={base} className="size-full object-cover" />}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="text-sm font-medium">{base}</div>
                                                        <div className="text-xs text-amber-700">
                                                            Rs {currentVariant.price.toFixed(0)} × {sel.qty} = Rs {(currentVariant.price * sel.qty).toFixed(0)}
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeDrink(base)}
                                                        className="rounded-md p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                                                        aria-label="Remove drink"
                                                    >
                                                        <X className="size-4" />
                                                    </button>
                                                </div>

                                                <div className="mt-3 flex flex-wrap items-center gap-3">
                                                    <div className="flex flex-wrap gap-1">
                                                        {group.variants.map((v) => (
                                                            <button
                                                                key={v.id}
                                                                type="button"
                                                                onClick={() => setDrinkVariant(base, v.id)}
                                                                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                                                                    sel.variantId === v.id
                                                                        ? 'border-amber-600 bg-amber-600 text-white'
                                                                        : 'border-stone-300 bg-white text-stone-700 hover:border-amber-600'
                                                                }`}
                                                            >
                                                                {v.size}
                                                            </button>
                                                        ))}
                                                    </div>

                                                    <div className="ml-auto flex items-center rounded-md border border-stone-300 bg-white">
                                                        <button
                                                            type="button"
                                                            onClick={() => setDrinkQty(base, sel.qty - 1)}
                                                            className="p-2 hover:bg-stone-100 disabled:opacity-40"
                                                            disabled={sel.qty <= 1}
                                                            aria-label="Decrease"
                                                        >
                                                            <Minus className="size-3" />
                                                        </button>
                                                        <span className="w-8 text-center text-sm font-medium">{sel.qty}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDrinkQty(base, sel.qty + 1)}
                                                            className="p-2 hover:bg-stone-100"
                                                            aria-label="Increase"
                                                        >
                                                            <Plus className="size-3" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {availableDrinkBases.length > 0 && (
                                    <AddonPicker
                                        label={Object.keys(addedDrinks).length === 0 ? '+ Add a Drink' : '+ Add another drink'}
                                        options={availableDrinkBases.map((base) => {
                                            const group = drinkGroups.find((g) => g.base === base)!;
                                            return {
                                                key: base,
                                                title: base,
                                                subtitle: `from Rs ${group.variants[0].price.toFixed(0)}`,
                                                image: group.image,
                                            };
                                        })}
                                        onPick={(key) => addDrink(key)}
                                    />
                                )}
                            </div>
                        )}

                        {/* Raita — picker + qty */}
                        {raita.length > 0 && (
                            <div className="mt-6">
                                <h3 className="mb-2 text-sm font-semibold">
                                    Add Raita <span className="ml-1 text-xs font-normal text-stone-500">(optional)</span>
                                </h3>

                                <div className="space-y-2">
                                    {Object.entries(addedRaita).map(([idStr, qty]) => {
                                        const id = Number(idStr);
                                        const r = raita.find((rr) => rr.id === id);
                                        if (!r) return null;
                                        const itemPrice = Number(r.discount_price ?? r.price);
                                        return (
                                            <div
                                                key={id}
                                                className="flex items-center gap-3 rounded-lg border-2 border-amber-600 bg-amber-50 p-3 ring-2 ring-amber-600/10"
                                            >
                                                <div className="size-12 flex-shrink-0 overflow-hidden rounded-md bg-stone-100">
                                                    {r.image && <img src={r.image} alt={r.name} className="size-full object-cover" />}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="text-sm font-medium">{r.name}</div>
                                                    <div className="text-xs text-amber-700">
                                                        Rs {itemPrice.toFixed(0)} × {qty} = Rs {(itemPrice * qty).toFixed(0)}
                                                    </div>
                                                </div>
                                                <div className="flex items-center rounded-md border border-stone-300 bg-white">
                                                    <button
                                                        type="button"
                                                        onClick={() => setRaitaQty(id, qty - 1)}
                                                        className="p-2 hover:bg-stone-100 disabled:opacity-40"
                                                        disabled={qty <= 1}
                                                        aria-label="Decrease"
                                                    >
                                                        <Minus className="size-3" />
                                                    </button>
                                                    <span className="w-8 text-center text-sm font-medium">{qty}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => setRaitaQty(id, qty + 1)}
                                                        className="p-2 hover:bg-stone-100"
                                                        aria-label="Increase"
                                                    >
                                                        <Plus className="size-3" />
                                                    </button>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeRaita(id)}
                                                    className="rounded-md p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                                                    aria-label="Remove raita"
                                                >
                                                    <X className="size-4" />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>

                                {availableRaita.length > 0 && (
                                    <AddonPicker
                                        label={Object.keys(addedRaita).length === 0 ? '+ Add Raita' : '+ Add another raita'}
                                        options={availableRaita.map((r) => ({
                                            key: String(r.id),
                                            title: r.name,
                                            subtitle: `Rs ${Number(r.discount_price ?? r.price).toFixed(0)}`,
                                            image: r.image,
                                        }))}
                                        onPick={(key) => addRaita(Number(key))}
                                    />
                                )}
                            </div>
                        )}

                        {/* Desktop / tablet: in-page total + actions. */}
                        <div className="mt-auto hidden pt-6 sm:block">
                            <div className="flex items-baseline justify-between border-t border-stone-200 pt-4">
                                <span className="text-sm text-stone-500">Total</span>
                                <span className="text-2xl font-bold">Rs {total.toFixed(0)}</span>
                            </div>

                            <div className="mt-4 flex gap-3">
                                <button
                                    onClick={() => submit(false)}
                                    disabled={submitting !== null}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-stone-900 bg-white px-5 py-3 text-sm font-semibold text-stone-900 transition hover:bg-stone-100 disabled:opacity-60"
                                >
                                    <ShoppingCart className="size-4" />
                                    {submitting === 'cart' ? 'Adding...' : 'Add to Cart'}
                                </button>
                                <button
                                    onClick={() => submit(true)}
                                    disabled={submitting !== null}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-600/30 transition hover:bg-amber-700 active:scale-95 disabled:opacity-60"
                                >
                                    <Zap className="size-4" />
                                    {submitting === 'buy' ? 'Processing...' : 'Buy Now'}
                                </button>
                            </div>
                        </div>

                        {/* Mobile: spacer to avoid sticky bar overlap */}
                        <div className="h-28 sm:hidden" />
                    </div>
                </div>

                {/* Mobile sticky action bar */}
                <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] backdrop-blur sm:hidden">
                    <div className="mx-auto flex max-w-6xl items-center gap-3">
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wide text-stone-500">Total</span>
                            <span className="text-lg font-bold">Rs {total.toFixed(0)}</span>
                        </div>
                        <button
                            onClick={() => submit(false)}
                            disabled={submitting !== null}
                            className="ml-auto flex items-center justify-center gap-1 rounded-lg border-2 border-stone-900 bg-white px-3 py-2.5 text-xs font-semibold text-stone-900 transition active:scale-95 disabled:opacity-60"
                        >
                            <ShoppingCart className="size-4" />
                            {submitting === 'cart' ? '...' : 'Cart'}
                        </button>
                        <button
                            onClick={() => submit(true)}
                            disabled={submitting !== null}
                            className="flex items-center justify-center gap-1 rounded-lg bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md transition active:scale-95 disabled:opacity-60"
                        >
                            <Zap className="size-4" />
                            {submitting === 'buy' ? 'Processing...' : 'Buy Now'}
                        </button>
                    </div>
                </div>

                {/* Related */}
                {related.length > 0 && (
                    <section className="mt-16">
                        <h2 className="mb-6 font-serif text-2xl font-bold">You may also like</h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {related.map((p) => (
                                <ProductCard
                                    key={p.id}
                                    product={p}
                                    onAdd={() => router.post(route('cart.add'), { product_id: p.id, quantity: 1 }, { preserveScroll: true })}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}

interface AddonPickerOption {
    key: string;
    title: string;
    subtitle: string;
    image: string | null;
}

function AddonPicker({
    label,
    options,
    onPick,
}: {
    label: string;
    options: AddonPickerOption[];
    onPick: (key: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', onClick);
        return () => document.removeEventListener('mousedown', onClick);
    }, [open]);

    return (
        <div className="relative mt-2" ref={ref}>
            <button
                type="button"
                onClick={() => setOpen((s) => !s)}
                className="flex w-full items-center justify-between rounded-lg border-2 border-dashed border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-700 transition hover:border-amber-600 hover:text-amber-700"
            >
                <span>{label}</span>
                <span className="text-xs text-stone-400">choose</span>
            </button>
            {open && (
                <div className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-lg border border-stone-200 bg-white shadow-lg">
                    <ul className="max-h-72 overflow-y-auto py-1">
                        {options.map((opt) => (
                            <li key={opt.key}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onPick(opt.key);
                                        setOpen(false);
                                    }}
                                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-amber-50"
                                >
                                    <div className="size-10 flex-shrink-0 overflow-hidden rounded-md bg-stone-100">
                                        {opt.image && <img src={opt.image} alt={opt.title} className="size-full object-cover" />}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-sm font-medium">{opt.title}</div>
                                        <div className="text-xs text-stone-500">{opt.subtitle}</div>
                                    </div>
                                    <Plus className="size-4 text-amber-600" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

function PortionButton({
    active,
    onClick,
    label,
    sub,
    price,
}: {
    active: boolean;
    onClick: () => void;
    label: string;
    sub: string;
    price: number;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex flex-col items-start rounded-xl border-2 p-4 text-left transition ${
                active
                    ? 'border-amber-600 bg-amber-50 ring-2 ring-amber-600/20'
                    : 'border-stone-200 bg-white hover:border-stone-300'
            }`}
        >
            <span className={`text-base font-semibold ${active ? 'text-amber-800' : 'text-stone-900'}`}>
                {label}
            </span>
            <span className="text-xs text-stone-500">{sub}</span>
            <span className={`mt-2 text-lg font-bold ${active ? 'text-amber-700' : 'text-stone-700'}`}>
                Rs {price.toFixed(0)}
            </span>
        </button>
    );
}

