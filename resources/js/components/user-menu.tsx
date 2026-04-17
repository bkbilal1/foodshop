import { type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { LayoutDashboard, LogOut, ShoppingBag, User as UserIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function UserMenu() {
    const { auth } = usePage<SharedData>().props;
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

    if (!auth.user) {
        return (
            <>
                <Link href={route('login')} className="hidden rounded-md px-3 py-2 text-sm font-medium hover:bg-stone-100 sm:inline-block">
                    Sign in
                </Link>
                <Link href={route('register')} className="hidden rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 sm:inline-block">
                    Sign up
                </Link>
            </>
        );
    }

    const initial = auth.user.name.trim().charAt(0).toUpperCase();
    const isAdmin = auth.user.role === 'super_admin' || auth.user.role === 'branch_admin';

    const logout = () => {
        setOpen(false);
        router.post(route('logout'));
    };

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen((s) => !s)}
                className="flex items-center gap-2 rounded-full p-1 transition hover:bg-stone-100"
                aria-label="Account menu"
            >
                <span className="flex size-9 items-center justify-center rounded-full bg-amber-600 text-sm font-bold text-white">
                    {initial}
                </span>
            </button>
            {open && (
                <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-lg border border-stone-200 bg-white text-stone-900 shadow-lg">
                    <div className="border-b border-stone-100 px-4 py-3">
                        <p className="truncate text-sm font-semibold">{auth.user.name}</p>
                        <p className="truncate text-xs text-stone-500">{auth.user.email}</p>
                        <p className="mt-1 inline-block rounded-full bg-stone-100 px-2 py-0.5 text-[10px] uppercase tracking-wide text-stone-600">
                            {auth.user.role.replace('_', ' ')}
                        </p>
                    </div>
                    <div className="py-1 text-sm">
                        {isAdmin && (
                            <Link
                                href={route('dashboard')}
                                onClick={() => setOpen(false)}
                                className="flex items-center gap-3 px-4 py-2 hover:bg-stone-100"
                            >
                                <LayoutDashboard className="size-4 text-stone-500" />
                                Dashboard
                            </Link>
                        )}
                        <Link
                            href={route('orders.index')}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 px-4 py-2 hover:bg-stone-100"
                        >
                            <ShoppingBag className="size-4 text-stone-500" />
                            My Orders
                        </Link>
                        <Link
                            href={route('profile.edit')}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 px-4 py-2 hover:bg-stone-100"
                        >
                            <UserIcon className="size-4 text-stone-500" />
                            Profile
                        </Link>
                    </div>
                    <div className="border-t border-stone-100 py-1">
                        <button
                            type="button"
                            onClick={logout}
                            className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                        >
                            <LogOut className="size-4" />
                            Log out
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
