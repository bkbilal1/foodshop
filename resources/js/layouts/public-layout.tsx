import UserMenu from '@/components/user-menu';
import { type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { LayoutDashboard, LogOut, Menu, ShoppingBag, ShoppingCart, User as UserIcon, X } from 'lucide-react';
import { ReactNode, useState } from 'react';

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { auth, cartCount, flash } = usePage<SharedData>().props;
    const [open, setOpen] = useState(false);

    const logout = () => {
        router.post(route('logout'));
    };

    return (
        <div className="min-h-screen overflow-x-hidden bg-stone-50 text-stone-900">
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

                        {/* Desktop only: avatar dropdown */}
                        <div className="hidden md:block">
                            <UserMenu />
                        </div>

                        <button
                            onClick={() => setOpen((s) => !s)}
                            className="rounded-md p-2 hover:bg-stone-100 md:hidden"
                            aria-label="Open menu"
                        >
                            {open ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                    </div>
                </div>

                {/* Mobile drawer */}
                {open && (
                    <div className="border-t border-stone-200 bg-white md:hidden">
                        <div className="mx-auto flex max-w-7xl flex-col px-4 py-3 text-sm">
                            {auth.user && (
                                <div className="mb-2 flex items-center gap-3 rounded-lg bg-stone-50 p-3">
                                    <span className="flex size-10 items-center justify-center rounded-full bg-amber-600 text-base font-bold text-white">
                                        {auth.user.name.trim().charAt(0).toUpperCase()}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-semibold">{auth.user.name}</p>
                                        <p className="truncate text-xs text-stone-500">{auth.user.email}</p>
                                        <span className="mt-0.5 inline-block rounded-full bg-stone-200 px-2 py-0.5 text-[10px] uppercase tracking-wide text-stone-600">
                                            {auth.user.role.replace('_', ' ')}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <Link href="/" onClick={() => setOpen(false)} className="rounded-md px-2 py-2 hover:bg-stone-100">Home</Link>
                            <Link href={route('menu.index')} onClick={() => setOpen(false)} className="rounded-md px-2 py-2 hover:bg-stone-100">Menu</Link>
                            <Link href={route('cart.index')} onClick={() => setOpen(false)} className="rounded-md px-2 py-2 hover:bg-stone-100">Cart</Link>

                            {auth.user && (
                                <>
                                    <div className="my-2 border-t border-stone-200" />
                                    {(auth.user.role === 'super_admin' || auth.user.role === 'branch_admin') && (
                                        <Link
                                            href={route('dashboard')}
                                            onClick={() => setOpen(false)}
                                            className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-stone-100"
                                        >
                                            <LayoutDashboard className="size-4 text-stone-500" /> Dashboard
                                        </Link>
                                    )}
                                    <Link
                                        href={route('orders.index')}
                                        onClick={() => setOpen(false)}
                                        className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-stone-100"
                                    >
                                        <ShoppingBag className="size-4 text-stone-500" /> My Orders
                                    </Link>
                                    <Link
                                        href={route('profile.edit')}
                                        onClick={() => setOpen(false)}
                                        className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-stone-100"
                                    >
                                        <UserIcon className="size-4 text-stone-500" /> Profile
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setOpen(false);
                                            logout();
                                        }}
                                        className="mt-1 flex items-center gap-3 rounded-md px-2 py-2 text-left text-rose-600 hover:bg-rose-50"
                                    >
                                        <LogOut className="size-4" /> Log out
                                    </button>
                                </>
                            )}

                            {!auth.user && (
                                <div className="mt-2 flex gap-2 border-t border-stone-200 pt-3">
                                    <Link href={route('login')} onClick={() => setOpen(false)} className="flex-1 rounded-md border border-stone-300 px-3 py-2 text-center">Sign in</Link>
                                    <Link href={route('register')} onClick={() => setOpen(false)} className="flex-1 rounded-md bg-amber-600 px-3 py-2 text-center text-white">Sign up</Link>
                                </div>
                            )}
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
