import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Building2, ClipboardList, Globe, LayoutGrid, ShoppingBag, UtensilsCrossed, Users } from 'lucide-react';
import AppLogo from './app-logo';

const footerNavItems: NavItem[] = [
    {
        title: 'View Site',
        url: '/',
        icon: Globe,
    },
];

export function AppSidebar() {
    const { auth, pendingOrdersCount } = usePage<SharedData>().props;
    const role = auth.user?.role;

    const items: NavItem[] = [
        { title: 'Dashboard', url: '/dashboard', icon: LayoutGrid },
    ];

    if (role === 'super_admin' || role === 'branch_admin') {
        items.push(
            { title: 'Products', url: '/admin/products', icon: UtensilsCrossed },
            { title: 'Orders', url: '/admin/orders', icon: ClipboardList, badge: pendingOrdersCount },
        );
    }

    if (role === 'super_admin') {
        items.push(
            { title: 'Branches', url: '/admin/branches', icon: Building2 },
            { title: 'Users', url: '/admin/users', icon: Users },
        );
    }

    if (role === 'customer') {
        items.push(
            { title: 'Browse Menu', url: '/menu', icon: UtensilsCrossed },
            { title: 'My Orders', url: '/orders', icon: ShoppingBag },
        );
    }

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={items} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
