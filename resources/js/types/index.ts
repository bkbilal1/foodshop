import { LucideIcon } from 'lucide-react';

export type UserRole = 'super_admin' | 'branch_admin' | 'customer';

export interface Auth {
    user: User | null;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
    badge?: number | null;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    cartCount: number;
    pendingOrdersCount: number;
    flash: { success?: string | null; error?: string | null };
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    branch_id: number | null;
    phone: string | null;
    address: string | null;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface Branch {
    id: number;
    name: string;
    slug: string;
    city: string | null;
    address: string | null;
    phone: string | null;
    is_active: boolean;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    image: string | null;
}

export interface Product {
    id: number;
    branch_id: number;
    category_id: number | null;
    name: string;
    slug: string;
    description: string | null;
    price: string;
    discount_price: string | null;
    image: string | null;
    is_featured: boolean;
    is_active: boolean;
    stock: number;
    branch?: Branch;
    category?: Category;
}

export interface OrderItem {
    id: number;
    order_id: number;
    product_id: number | null;
    product_name: string;
    unit_price: string;
    quantity: number;
    line_total: string;
}

export interface Order {
    id: number;
    order_number: string;
    user_id: number;
    branch_id: number;
    status: 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
    subtotal: string;
    delivery_fee: string;
    total: string;
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    notes: string | null;
    cancellation_reason: string | null;
    payment_method: 'cod' | 'card' | 'upi';
    created_at: string;
    items?: OrderItem[];
    branch?: Branch;
    user?: User;
}
