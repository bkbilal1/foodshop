import PublicLayout from '@/layouts/public-layout';
import { type Branch, type Product } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { MapPin, Phone, Store } from 'lucide-react';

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
    branch: Branch | null;
    profile: { name: string; phone: string | null; address: string | null };
}

export default function CheckoutIndex({ items, subtotal, deliveryFee, total, branch, profile }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        customer_name: profile.name || '',
        customer_phone: profile.phone || '',
        customer_address: profile.address || '',
        notes: '',
        payment_method: 'cod' as 'cod' | 'card' | 'upi',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('checkout.place'));
    };

    return (
        <PublicLayout>
            <Head title="Checkout — ChammanBiryani" />
            <div className="mx-auto max-w-5xl px-4 py-10">
                <h1 className="font-serif text-3xl font-bold">Checkout</h1>

                <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        {/* Branch confirmation — order will be sent to this branch's admin */}
                        {branch && (
                            <section className="rounded-xl border-2 border-amber-200 bg-amber-50 p-5">
                                <div className="flex items-start gap-3">
                                    <div className="flex size-10 flex-shrink-0 items-center justify-center rounded-full bg-amber-600 text-white">
                                        <Store className="size-5" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs uppercase tracking-wider text-amber-700">Order will be sent to</p>
                                        <h2 className="font-serif text-lg font-bold text-amber-900">{branch.name}</h2>
                                        {branch.address && (
                                            <p className="mt-1 flex items-center gap-1 text-sm text-amber-900">
                                                <MapPin className="size-3.5" /> {branch.address}
                                            </p>
                                        )}
                                        {branch.phone && (
                                            <p className="flex items-center gap-1 text-sm text-amber-900">
                                                <Phone className="size-3.5" /> {branch.phone}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </section>
                        )}

                        <section className="rounded-xl bg-white p-5 ring-1 ring-stone-200">
                            <h2 className="font-semibold">Delivery Details</h2>
                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                                <Field label="Full Name" error={errors.customer_name}>
                                    <input className="input" value={data.customer_name} onChange={(e) => setData('customer_name', e.target.value)} required />
                                </Field>
                                <Field label="Phone" error={errors.customer_phone}>
                                    <input className="input" value={data.customer_phone} onChange={(e) => setData('customer_phone', e.target.value)} required />
                                </Field>
                                <Field label="Delivery Address" error={errors.customer_address} className="md:col-span-2">
                                    <textarea className="input min-h-20" value={data.customer_address} onChange={(e) => setData('customer_address', e.target.value)} required />
                                </Field>
                                <Field label="Notes (optional)" error={errors.notes} className="md:col-span-2">
                                    <textarea className="input min-h-16" value={data.notes} onChange={(e) => setData('notes', e.target.value)} />
                                </Field>
                            </div>
                        </section>

                        <section className="rounded-xl bg-white p-5 ring-1 ring-stone-200">
                            <h2 className="font-semibold">Payment Method</h2>
                            <div className="mt-3 grid gap-2 md:grid-cols-3">
                                {([
                                    { v: 'cod', label: 'Cash on Delivery' },
                                    { v: 'card', label: 'Card' },
                                    { v: 'upi', label: 'UPI / Easypaisa' },
                                ] as const).map((m) => (
                                    <label key={m.v} className={`flex cursor-pointer items-center gap-2 rounded-md border p-3 text-sm ${data.payment_method === m.v ? 'border-amber-600 bg-amber-50' : 'border-stone-300'}`}>
                                        <input type="radio" name="payment" value={m.v} checked={data.payment_method === m.v} onChange={() => setData('payment_method', m.v)} />
                                        {m.label}
                                    </label>
                                ))}
                            </div>
                        </section>
                    </div>

                    <aside className="h-fit rounded-xl bg-white p-5 ring-1 ring-stone-200">
                        <h2 className="font-semibold">Order Summary</h2>
                        <ul className="mt-3 divide-y divide-stone-200 text-sm">
                            {items.map((l) => (
                                <li key={l.product.id} className="flex justify-between py-2">
                                    <span>{l.product.name} × {l.quantity}</span>
                                    <span>Rs {l.line_total.toFixed(0)}</span>
                                </li>
                            ))}
                        </ul>
                        <dl className="mt-4 space-y-2 border-t pt-3 text-sm">
                            <div className="flex justify-between"><dt>Subtotal</dt><dd>Rs {subtotal.toFixed(0)}</dd></div>
                            <div className="flex justify-between"><dt>Delivery</dt><dd>Rs {deliveryFee.toFixed(0)}</dd></div>
                            <div className="flex justify-between border-t pt-2 text-base font-bold"><dt>Total</dt><dd>Rs {total.toFixed(0)}</dd></div>
                        </dl>
                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-5 w-full rounded-md bg-amber-600 py-2.5 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60"
                        >
                            {processing ? 'Placing...' : 'Place Order'}
                        </button>
                    </aside>
                </form>
            </div>
            <style>{`.input{width:100%;border:1px solid #d6d3d1;border-radius:.375rem;padding:.5rem .75rem;font-size:.875rem;background:#fff}.input:focus{outline:none;border-color:#d97706}`}</style>
        </PublicLayout>
    );
}

function Field({ label, error, children, className = '' }: { label: string; error?: string; children: React.ReactNode; className?: string }) {
    return (
        <div className={className}>
            <label className="mb-1 block text-xs font-medium text-stone-700">{label}</label>
            {children}
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
    );
}
