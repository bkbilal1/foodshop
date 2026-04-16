# ChammanBiryani — food-stite

A multi-branch food ordering web app for **ChammanBiryani**, built with **Laravel 12 + React + Inertia + TypeScript + MySQL**.

## Features

- **Public landing page** — hero, top products, offer banner, category grid, about, featured treats, branches, footer.
- **Three roles** — `super_admin`, `branch_admin`, `customer` (single `role` column on `users`, gated by middleware).
- **Multi-branch** — branches own their own products and orders. Branch admins only see their branch.
- **Customer flow** — browse menu (filter by branch & category), cart (session-based), checkout, order history.
- **Super admin** — manage branches, users, products (any branch), and orders (all branches).
- **Branch admin** — manage own branch's products and orders.
- **Custom logo + favicon** — biryani-bowl SVG mark.

## Roles & seeded accounts

All seeded passwords: `password`

| Role          | Email                                  |
| ------------- | -------------------------------------- |
| Super Admin   | `superadmin@chammanbiryani.test`       |
| Branch Admin  | `lahore@chammanbiryani.test`           |
| Branch Admin  | `karachi@chammanbiryani.test`          |
| Customer      | `customer@chammanbiryani.test`         |

## Setup

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
# Make sure MySQL is running, then create the database `food`
php artisan migrate:fresh --seed
npm run build
php artisan serve
```

## Routes (high level)

| Path                  | Who         |
| --------------------- | ----------- |
| `/`                   | Public      |
| `/menu`               | Public      |
| `/cart`               | Public      |
| `/checkout`           | Auth        |
| `/orders`             | Auth        |
| `/dashboard`          | Auth (role-aware tiles) |
| `/admin/products`     | Admins      |
| `/admin/orders`       | Admins      |
| `/admin/branches`     | Super admin |
| `/admin/users`        | Super admin |

## Stack

- Laravel 12 (PHP 8.2)
- Inertia.js + React 19 + TypeScript
- Tailwind CSS 4 + shadcn-style UI primitives
- MySQL 8
- Vite 6
