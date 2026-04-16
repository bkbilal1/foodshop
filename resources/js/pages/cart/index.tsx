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
                        <Link href={route('menu.index')} className="mt-4 inline-block rounded-md bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700">
                            Browse Menu
                        </Link>
                    </div>
                ) : (
                    <div className="mt-6 grid gap-6 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <ul className="divide-y divide-stone-200 overflow-hidden rounded-xl bg-white ring-1 ring-stone-200">
                                {items.map((line) => (
                                    <li key={line.product.id} className="flex items-center gap-4 p-4">
                                        <div className="size-20 overflow-hidden rounded-md bg-stone-100">
                                            {line.product.image && (
                                                <img src={line.product.image} alt={line.product.name} className="size-full object-cover" />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-semibold">{line.product.name}</div>
                                            <div className="text-xs text-stone-500">{line.product.branch?.name}</div>
                                            <div className="mt-1 text-sm text-amber-700">Rs {line.unit_price.toFixed(0)}</div>
                                        </div>
                                        <div className="flex items-center gap-2 rounded-md border border-stone-300">
                                            <button onClick={() => setQty(line.product.id, Math.max(0, line.quantity - 1))} className="p-2 hover:bg-stone-100">
                                                <Minus className="size-3" />
                                            </button>
                                            <span className="w-8 text-center text-sm">{line.quantity}</span>
                                            <button onClick={() => setQty(line.product.id, line.quantity + 1)} className="p-2 hover:bg-stone-100">
                                                <Plus className="size-3" />
                                            </button>
                                        </div>
                                        <div className="w-24 text-right font-semibold">Rs {line.line_total.toFixed(0)}</div>
                                        <button onClick={() => remove(line.product.id)} className="rounded-md p-2 text-stone-400 hover:bg-rose-50 hover:text-rose-600">
                                            <Trash2 className="size-4" />
                                        </button>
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
