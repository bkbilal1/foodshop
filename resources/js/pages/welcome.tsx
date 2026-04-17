import ProductCard from '@/components/product-card';
import UserMenu from '@/components/user-menu';
import { type Branch, type Category, type Product, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Facebook, Instagram, LayoutDashboard, LogOut, MapPin, Menu, Phone, ShoppingBag, ShoppingCart, Twitter, User as UserIcon, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface WelcomeProps {
    topProducts: Product[];
    featuredProducts: Product[];
    categories: Category[];
    branches: Branch[];
}

export default function Welcome({ topProducts, featuredProducts, categories, branches }: WelcomeProps) {
    const { auth, cartCount } = usePage<SharedData & WelcomeProps>().props;
    const [navOpen, setNavOpen] = useState(false);

    const addToCart = (productId: number) => {
        router.post(
            route('cart.add'),
            { product_id: productId, quantity: 1 },
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="ChammanBiryani — Authentic Lahori Taste">
                <meta name="description" content="ChammanBiryani — authentic biryani, BBQ and desserts. Order online from your nearest branch." />
            </Head>

            <div className="min-h-screen overflow-x-hidden bg-stone-50 text-stone-900">
                {/* Top bar */}
                <div className="bg-stone-900 text-stone-200 text-xs">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2">
                        <div className="flex items-center gap-4">
                            <span className="hidden items-center gap-1 sm:flex"><Phone className="size-3" /> 0300-CHAMMAN</span>
                            <span className="hidden items-center gap-1 md:flex"><MapPin className="size-3" /> {branches.length} branches across Pakistan</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <a href="#" className="hover:text-amber-300"><Facebook className="size-3.5" /></a>
                            <a href="#" className="hover:text-amber-300"><Instagram className="size-3.5" /></a>
                            <a href="#" className="hover:text-amber-300"><Twitter className="size-3.5" /></a>
                        </div>
                    </div>
                </div>

                {/* Header */}
                <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="flex size-10 items-center justify-center rounded-md bg-amber-600">
                                <BowlIcon className="size-7 text-white" />
                            </div>
                            <div className="leading-tight">
                                <div className="font-serif text-lg font-bold text-stone-900">ChammanBiryani</div>
                                <div className="text-[10px] uppercase tracking-widest text-amber-700">Authentic Lahori Taste</div>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
                            <Link href="/" className="hover:text-amber-700">Home</Link>
                            <Link href={route('menu.index')} className="hover:text-amber-700">Menu</Link>
                            <a href="#explore" className="hover:text-amber-700">Categories</a>
                            <a href="#about" className="hover:text-amber-700">About</a>
                            <a href="#branches" className="hover:text-amber-700">Branches</a>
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
                                onClick={() => setNavOpen((s) => !s)}
                                className="rounded-md p-2 hover:bg-stone-100 md:hidden"
                                aria-label="Open menu"
                            >
                                {navOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                            </button>
                        </div>
                    </div>
                    {navOpen && (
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
                                <Link href="/" onClick={() => setNavOpen(false)} className="rounded-md px-2 py-2 hover:bg-stone-100">Home</Link>
                                <Link href={route('menu.index')} onClick={() => setNavOpen(false)} className="rounded-md px-2 py-2 hover:bg-stone-100">Menu</Link>
                                <a href="#explore" onClick={() => setNavOpen(false)} className="rounded-md px-2 py-2 hover:bg-stone-100">Categories</a>
                                <a href="#about" onClick={() => setNavOpen(false)} className="rounded-md px-2 py-2 hover:bg-stone-100">About</a>
                                <a href="#branches" onClick={() => setNavOpen(false)} className="rounded-md px-2 py-2 hover:bg-stone-100">Branches</a>

                                {auth.user && (
                                    <>
                                        <div className="my-2 border-t border-stone-200" />
                                        {(auth.user.role === 'super_admin' || auth.user.role === 'branch_admin') && (
                                            <Link
                                                href={route('dashboard')}
                                                onClick={() => setNavOpen(false)}
                                                className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-stone-100"
                                            >
                                                <LayoutDashboard className="size-4 text-stone-500" /> Dashboard
                                            </Link>
                                        )}
                                        <Link
                                            href={route('orders.index')}
                                            onClick={() => setNavOpen(false)}
                                            className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-stone-100"
                                        >
                                            <ShoppingBag className="size-4 text-stone-500" /> My Orders
                                        </Link>
                                        <Link
                                            href={route('profile.edit')}
                                            onClick={() => setNavOpen(false)}
                                            className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-stone-100"
                                        >
                                            <UserIcon className="size-4 text-stone-500" /> Profile
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setNavOpen(false);
                                                router.post(route('logout'));
                                            }}
                                            className="mt-1 flex items-center gap-3 rounded-md px-2 py-2 text-left text-rose-600 hover:bg-rose-50"
                                        >
                                            <LogOut className="size-4" /> Log out
                                        </button>
                                    </>
                                )}

                                {!auth.user && (
                                    <div className="mt-2 flex gap-2 border-t border-stone-200 pt-3">
                                        <Link href={route('login')} onClick={() => setNavOpen(false)} className="flex-1 rounded-md border border-stone-300 px-3 py-2 text-center">Sign in</Link>
                                        <Link href={route('register')} onClick={() => setNavOpen(false)} className="flex-1 rounded-md bg-amber-600 px-3 py-2 text-center text-white">Sign up</Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </header>

                {/* HERO */}
                <section
                    className="relative flex min-h-[calc(100svh-64px)] items-center overflow-hidden bg-stone-900 text-white sm:min-h-0"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=1800&q=85')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >
                    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:py-24 md:py-36">
                        <div className="max-w-2xl">
                            <h1 className="whitespace-nowrap font-serif text-[2rem] font-bold leading-tight sm:text-5xl md:text-6xl lg:text-7xl">
                                Chamman <span className="italic text-amber-300">Biryani</span>
                            </h1>
                            <p className="mt-5 max-w-lg text-lg text-stone-200 italic">
                                Zaiqe shor machate hen.
                            </p>
                            <div className="mt-8 flex gap-3">
                                <Link
                                    href={route('menu.index')}
                                    className="inline-flex items-center gap-2 rounded-md bg-amber-600 px-6 py-3 font-medium hover:bg-amber-700"
                                >
                                    <ShoppingBag className="size-4" /> Order Now
                                </Link>
                                <a
                                    href="#explore"
                                    className="inline-flex items-center gap-2 rounded-md border border-stone-300/40 bg-white/5 px-6 py-3 font-medium backdrop-blur hover:bg-white/10"
                                >
                                    Explore Menu
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                {/* TOP PRODUCTS */}
                <section className="mx-auto max-w-7xl px-4 py-16">
                    <SectionTitle title="Top Products" />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {topProducts.map((p) => (
                            <ProductCard key={p.id} product={p} onAdd={() => addToCart(p.id)} />
                        ))}
                    </div>
                </section>

                {/* OFFER BANNER */}
                <section className="mx-auto max-w-7xl px-4 pb-16">
                    <div
                        className="relative overflow-hidden rounded-2xl bg-stone-100 p-8 md:p-12"
                        style={{
                            backgroundImage:
                                "linear-gradient(to right, rgba(255,251,235,0.95) 0%, rgba(255,251,235,0.7) 60%, rgba(255,251,235,0.1) 100%), url('https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1400&q=80')",
                            backgroundSize: 'cover',
                            backgroundPosition: 'right center',
                        }}
                    >
                        <div className="max-w-md">
                            <span className="inline-block rounded-full bg-amber-600 px-3 py-1 text-xs font-bold text-white">LIMITED OFFER</span>
                            <h3 className="mt-3 font-serif text-3xl font-bold md:text-4xl">20% Off Your First Order</h3>
                            <p className="mt-2 text-stone-700">
                                Sign up today and enjoy 20% off your first online order from any of our branches.
                            </p>
                            <Link
                                href={auth.user ? route('menu.index') : route('register')}
                                className="mt-5 inline-block rounded-md bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
                            >
                                {auth.user ? 'Order Now' : 'Claim Offer'}
                            </Link>
                        </div>
                    </div>
                </section>

                {/* EXPLORE MORE / CATEGORIES */}
                <section id="explore" className="mx-auto max-w-7xl px-4 pb-16">
                    <SectionTitle title="Explore More" />
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
                        {categories.map((c) => (
                            <Link
                                key={c.id}
                                href={route('menu.index', { category: c.slug })}
                                className="group relative aspect-square overflow-hidden rounded-xl bg-stone-200"
                            >
                                {c.image && (
                                    <img
                                        src={c.image}
                                        alt={c.name}
                                        className="size-full object-cover transition duration-500 group-hover:scale-110"
                                    />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                                    <div className="text-sm font-semibold">{c.name}</div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* ABOUT */}
                <section
                    id="about"
                    className="relative overflow-hidden bg-stone-900 py-20 text-white"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(28,25,23,0.85), rgba(28,25,23,0.95)), url('https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1400&q=80')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >
                    <div className="mx-auto max-w-3xl px-4 text-center">
                        <p className="font-serif text-amber-300 italic">About Us</p>
                        <h2 className="mt-2 font-serif text-4xl font-bold">A Taste That Tells a Story</h2>
                        <p className="mt-4 text-stone-300">
                            From a small kitchen in Lahore's old city, ChammanBiryani has grown into one of
                            Pakistan's most loved biryani brands. We still cook the way our founders did —
                            in copper handis, over slow charcoal, with spices ground fresh every morning.
                        </p>
                        <Link
                            href="#branches"
                            className="mt-6 inline-block rounded-md bg-amber-600 px-5 py-2.5 text-sm font-medium hover:bg-amber-700"
                        >
                            Visit a Branch
                        </Link>
                    </div>
                </section>

                {/* FEATURED */}
                <section className="mx-auto max-w-7xl px-4 py-16">
                    <SectionTitle title="Featured Treats" />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {featuredProducts.map((p) => (
                            <ProductCard key={p.id} product={p} onAdd={() => addToCart(p.id)} />
                        ))}
                    </div>
                </section>

                {/* BRANCHES */}
                <section id="branches" className="bg-stone-100 py-16">
                    <div className="mx-auto max-w-7xl px-4">
                        <SectionTitle title="Our Branches" />
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {branches.map((b) => (
                                <div key={b.id} className="rounded-xl bg-white p-6 shadow-sm">
                                    <div className="flex items-center gap-2 text-amber-700">
                                        <MapPin className="size-4" />
                                        <span className="text-sm font-semibold uppercase tracking-wide">{b.city}</span>
                                    </div>
                                    <h3 className="mt-2 font-serif text-xl font-bold">{b.name}</h3>
                                    <p className="mt-1 text-sm text-stone-600">{b.address}</p>
                                    <p className="mt-1 text-sm text-stone-600"><Phone className="mr-1 inline size-3.5" />{b.phone}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* FOOTER */}
                <footer className="bg-stone-950 text-stone-300">
                    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
                        <div>
                            <div className="mb-3 flex items-center gap-2">
                                <div className="flex size-9 items-center justify-center rounded-md bg-amber-600">
                                    <BowlIcon className="size-6 text-white" />
                                </div>
                                <div className="font-serif text-lg font-bold text-white">ChammanBiryani</div>
                            </div>
                            <p className="text-sm">Authentic Lahori taste, served fresh from our kitchen to your home.</p>
                        </div>
                        <div>
                            <h4 className="mb-3 font-bold text-white">About Us</h4>
                            <ul className="space-y-2 text-sm">
                                <li><a href="#about" className="hover:text-amber-300">Our Story</a></li>
                                <li><a href="#branches" className="hover:text-amber-300">Branches</a></li>
                                <li><a href="#" className="hover:text-amber-300">Careers</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="mb-3 font-bold text-white">Explore</h4>
                            <ul className="space-y-2 text-sm">
                                <li><Link href={route('menu.index')} className="hover:text-amber-300">Menu</Link></li>
                                <li><Link href={route('cart.index')} className="hover:text-amber-300">Cart</Link></li>
                                {auth.user ? (
                                    <li><Link href={route('dashboard')} className="hover:text-amber-300">Dashboard</Link></li>
                                ) : (
                                    <li><Link href={route('login')} className="hover:text-amber-300">Sign in</Link></li>
                                )}
                            </ul>
                        </div>
                        <div>
                            <h4 className="mb-3 font-bold text-white">Stay in the loop</h4>
                            <NewsletterForm />
                        </div>
                    </div>
                    <div className="border-t border-stone-800 py-4 text-center text-xs text-stone-500">
                        &copy; {new Date().getFullYear()} ChammanBiryani. All rights reserved.
                    </div>
                </footer>
            </div>
        </>
    );
}

function SectionTitle({ title }: { title: string }) {
    return (
        <div className="mb-8 text-center">
            <h2 className="font-serif text-3xl font-bold md:text-4xl">{title}</h2>
            <div className="mx-auto mt-2 h-1 w-16 rounded-full bg-amber-600" />
        </div>
    );
}

function NewsletterForm() {
    const [email, setEmail] = useState('');
    const [done, setDone] = useState(false);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (email) setDone(true);
    };

    return done ? (
        <p className="text-sm text-amber-300">Thanks — you're on the list!</p>
    ) : (
        <form onSubmit={submit} className="flex gap-2">
            <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 rounded-md border border-stone-700 bg-stone-900 px-3 py-2 text-sm placeholder:text-stone-500 focus:border-amber-600 focus:outline-none"
            />
            <button type="submit" className="rounded-md bg-amber-600 px-3 py-2 text-sm font-medium text-white hover:bg-amber-700">
                Join
            </button>
        </form>
    );
}

function BowlIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
            <ellipse cx="32" cy="28" rx="22" ry="8" fill="#FFF6E0" />
            <circle cx="22" cy="25" r="1.5" fill="#C8302B" />
            <circle cx="30" cy="23" r="1.5" fill="#1F7A3A" />
            <circle cx="40" cy="26" r="1.5" fill="#C8302B" />
            <path d="M6 30 Q 32 60 58 30 Z" fill="currentColor" />
            <path d="M6 30 H 58" stroke="#5B3010" strokeWidth="1.5" />
        </svg>
    );
}
