import { type Product } from '@/types';
import { Link } from '@inertiajs/react';
import { Info } from 'lucide-react';
import { useState } from 'react';

interface Props {
    product: Product;
    onAdd: () => void;
}

export default function ProductCard({ product, onAdd }: Props) {
    const [showInfo, setShowInfo] = useState(false);
    const price = Number(product.discount_price ?? product.price);
    const hasDiscount = product.discount_price !== null;

    return (
        <div className="group relative flex aspect-[4/5] flex-col overflow-hidden rounded-2xl text-white shadow-xl ring-1 ring-stone-800">
            {/* Product image fills the whole card */}
            {product.image ? (
                <img
                    src={product.image}
                    alt={product.name}
                    className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-110"
                />
            ) : (
                <div className="absolute inset-0 bg-stone-800" />
            )}

            {/* Dark gradient overlay for text legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/15" />

            {/* Sale badge */}
            {hasDiscount && (
                <span className="absolute left-3 top-3 z-10 rounded-full bg-amber-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                    Sale
                </span>
            )}

            {/* Info button (top right) */}
            <button
                type="button"
                onClick={() => setShowInfo((s) => !s)}
                className="absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-full border border-white/40 bg-black/30 text-white backdrop-blur-sm transition hover:border-amber-500 hover:text-amber-300"
                aria-label="Show details"
            >
                <Info className="size-4" />
            </button>

            {/* Clickable layer over the image */}
            <Link
                href={route('products.show', product.id)}
                aria-label={product.name}
                className="absolute inset-x-0 top-0 bottom-32 z-[5]"
            />

            {/* Bottom overlay content */}
            <div className="relative z-10 mt-auto flex flex-col gap-2 p-4">
                <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold tracking-tight drop-shadow-md">Rs {price.toFixed(0)}</span>
                    {hasDiscount && (
                        <span className="text-sm text-stone-300 line-through">Rs {Number(product.price).toFixed(0)}</span>
                    )}
                </div>

                <div className="flex items-end justify-between gap-3">
                    <div className="flex-1 min-w-0">
                        <Link href={route('products.show', product.id)} className="block hover:text-amber-300">
                            <h3 className="truncate text-base font-semibold drop-shadow-md">{product.name}</h3>
                            {product.category?.name && (
                                <p className="text-[11px] uppercase tracking-wide text-stone-300">{product.category.name}</p>
                            )}
                        </Link>
                    </div>
                    <button
                        onClick={onAdd}
                        className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-amber-700 active:scale-95"
                    >
                        Add
                    </button>
                </div>
            </div>

            {/* Info overlay */}
            {showInfo && product.description && (
                <button
                    type="button"
                    onClick={() => setShowInfo(false)}
                    className="absolute inset-0 z-20 flex flex-col justify-end bg-black/85 p-5 text-left text-sm text-stone-200 backdrop-blur-sm"
                >
                    <p className="text-xs uppercase tracking-wider text-amber-400">{product.name}</p>
                    <p className="mt-2 leading-relaxed">{product.description}</p>
                    <p className="mt-3 text-[10px] uppercase tracking-wider text-stone-500">tap to close</p>
                </button>
            )}
        </div>
    );
}
