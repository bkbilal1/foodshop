import PublicLayout from '@/layouts/public-layout';
import { type Product, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Minus, Plus, Trash2 } from 'lucide-react';

interface CartLine {
    product: Product;
    quantity: number;
    unit_price: number;
    line_total: number;
}

interface Props {
    items: CartLine[];
    subtotal: number;
    deliveryFee: number;
    total: number;
}

export default function CartIndex({ items, subtotal, deliveryFee, total }: Props) {
    const { auth } = usePage<SharedData>().props;

    const setQty = (productId: number, quantity: number) => {
        router.patch(route('cart.update', productId), { quantity }, { preserveScroll: true });
    };

    const remove = (productId: number) => {
        router.delete(route('cart.remove', productId), { preserveScroll: true });
    };

    return (
        <PublicLayout>
            <Head title="Your Cart — ChammanBiryani" />
            <div className="mx-auto max-w-5xl px-4 py-10">
                <h1 className="font-serif text-3xl font-bold">Your Cart</h1>

                {items.length === 0 ? (
                    <div className="mt-8 rounded-xl bg-white p-10 text-center ring-1 ring-stone-200">
                        <p className="text-stone-600">Your cart is empty.</p>
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                            <Link href={route('menu.index')} className="rounded-md bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700">
                                Browse Menu
                            </Link>
                            {auth.user && (
                                <Link href={route('orders.index')} className="rounded-md border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium hover:bg-stone-50">
                                    Track Your Orders
                                </Link>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="mt-6 grid gap-6 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <ul className="space-y-3 sm:space-y-0 sm:divide-y sm:divide-stone-200 sm:overflow-hidden sm:rounded-xl sm:bg-white sm:ring-1 sm:ring-stone-200">
                                {items.map((line) => (
                                    <li
                                        key={line.product.id}
                                        className="flex flex-wrap items-start gap-3 rounded-xl bg-white p-4 ring-1 ring-stone-200 sm:flex-nowrap sm:items-center sm:gap-4 sm:rounded-none sm:ring-0"
                                    >
                                        <div className="size-20 flex-shrink-0 overflow-hidden rounded-md bg-stone-100">
                                            {line.product.image && (
                                                <img src={line.product.image} alt={line.product.name} className="size-full object-cover" />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate font-semibold">{line.product.name}</div>
                                            <div className="truncate text-xs text-stone-500">{line.product.branch?.name}</div>
                                            <div className="mt-1 text-sm text-amber-700">Rs {line.unit_price.toFixed(0)}</div>
                                        </div>

                                        {/* Mobile: full-width row of qty + total + delete; Desktop: inline */}
                                        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:gap-4">
                                            <div className="flex items-center gap-1 rounded-md border border-stone-300">
                                                <button
                                                    onClick={() => setQty(line.product.id, Math.max(0, line.quantity - 1))}
                                                    className="p-2 hover:bg-stone-100"
                                                    aria-label="Decrease"
                                                >
                                                    <Minus className="size-3" />
                                                </button>
                                                <span className="w-8 text-center text-sm font-medium">{line.quantity}</span>
                                                <button
                                                    onClick={() => setQty(line.product.id, line.quantity + 1)}
                                                    className="p-2 hover:bg-stone-100"
                                                    aria-label="Increase"
                                                >
                                                    <Plus className="size-3" />
                                                </button>
                                            </div>
                                            <div className="w-20 text-right font-semibold sm:w-24">Rs {line.line_total.toFixed(0)}</div>
                                            <button
                                                onClick={() => remove(line.product.id)}
                                                className="rounded-md p-2 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                                                aria-label="Remove"
                                            >
                                                <Trash2 className="size-4" />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <aside className="rounded-xl bg-white p-5 ring-1 ring-stone-200">
                            <h2 className="font-semibold">Order Summary</h2>
                            <dl className="mt-4 space-y-2 text-sm">
                                <div className="flex justify-between"><dt>Subtotal</dt><dd>Rs {subtotal.toFixed(0)}</dd></div>
                                <div className="flex justify-between"><dt>Delivery</dt><dd>Rs {deliveryFee.toFixed(0)}</dd></div>
                                <div className="flex justify-between border-t pt-2 text-base font-bold"><dt>Total</dt><dd>Rs {total.toFixed(0)}</dd></div>
                            </dl>
                            {auth.user ? (
                                <Link href={route('checkout.show')} className="mt-5 block rounded-md bg-amber-600 py-2.5 text-center text-sm font-medium text-white hover:bg-amber-700">
                                    Proceed to Checkout
                                </Link>
                            ) : (
                                <Link href={route('login')} className="mt-5 block rounded-md bg-amber-600 py-2.5 text-center text-sm font-medium text-white hover:bg-amber-700">
                                    Sign in to Checkout
                                </Link>
                            )}
                            <Link href={route('menu.index')} className="mt-2 block py-2 text-center text-xs text-stone-500 hover:underline">
                                Continue shopping
                            </Link>
                        </aside>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
