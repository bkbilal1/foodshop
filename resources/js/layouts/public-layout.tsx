import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Menu, ShoppingCart, X } from 'lucide-react';
import { ReactNode, useState } from 'react';

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { auth, cartCount, flash } = usePage<SharedData>().props;
    const [open, setOpen] = useState(false);

    return (
        <div className="min-h-screen bg-stone-50 text-stone-900">
            <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="flex size-9 items-center justify-center rounded-md bg-amber-600">
                            <BowlIcon className="size-6 text-white" />
                        </div>
                        <div className="leading-tight">
                            <div className="font-serif text-base font-bold">ChammanBiryani</div>
                            <div className="text-[10px] uppercase tracking-widest text-amber-700">Lahori Taste</div>
                        </div>
                    </Link>
                    <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
                        <Link href="/" className="hover:text-amber-700">Home</Link>
                        <Link href={route('menu.index')} className="hover:text-amber-700">Menu</Link>
                        <Link href={route('cart.index')} className="hover:text-amber-700">Cart</Link>
                        {auth.user && <Link href={route('orders.index')} className="hover:text-amber-700">My Orders</Link>}
                    </nav>
                    <div className="flex items-center gap-2">
                        <Link href={route('cart.index')} className="relative rounded-md p-2 hover:bg-stone-100">
                            <ShoppingCart className="size-5" />
                            {cartCount > 0 && (
                                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                        {auth.user ? (
                            <Link href={route('dashboard')} className="hidden rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 sm:inline-block">Dashboard</Link>
                        ) : (
                            <>
                                <Link href={route('login')} className="hidden rounded-md px-3 py-2 text-sm font-medium hover:bg-stone-100 sm:inline-block">Sign in</Link>
                                <Link href={route('register')} className="hidden rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 sm:inline-block">Sign up</Link>
                            </>
                        )}
                        <button onClick={() => setOpen((s) => !s)} className="rounded-md p-2 hover:bg-stone-100 md:hidden">
                            {open ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                    </div>
                </div>
                {open && (
                    <div className="border-t border-stone-200 bg-white md:hidden">
                        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 text-sm">
                            <Link href="/" className="rounded-md px-2 py-2 hover:bg-stone-100">Home</Link>
                            <Link href={route('menu.index')} className="rounded-md px-2 py-2 hover:bg-stone-100">Menu</Link>
                            <Link href={route('cart.index')} className="rounded-md px-2 py-2 hover:bg-stone-100">Cart</Link>
                            {auth.user && <Link href={route('orders.index')} className="rounded-md px-2 py-2 hover:bg-stone-100">My Orders</Link>}
                        </div>
                    </div>
                )}
            </header>

            {flash?.success && (
                <div className="bg-emerald-100 px-4 py-2 text-center text-sm text-emerald-900">{flash.success}</div>
            )}
            {flash?.error && (
                <div className="bg-rose-100 px-4 py-2 text-center text-sm text-rose-900">{flash.error}</div>
            )}

            <main>{children}</main>

            <footer className="mt-12 bg-stone-950 py-8 text-center text-xs text-stone-400">
                &copy; {new Date().getFullYear()} ChammanBiryani — Authentic Lahori Taste.
            </footer>
        </div>
    );
}

function BowlIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
            <ellipse cx="32" cy="28" rx="22" ry="8" fill="#FFF6E0" />
            <path d="M6 30 Q 32 60 58 30 Z" fill="currentColor" />
            <path d="M6 30 H 58" stroke="#5B3010" strokeWidth="1.5" />
        </svg>
    );
}
