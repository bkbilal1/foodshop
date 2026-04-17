<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Super Admin
        User::updateOrCreate(
            ['email' => 'superadmin@chammanbiryani.test'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('password'),
                'role' => 'super_admin',
                'branch_id' => null,
                'phone' => '0300-0000000',
                'address' => 'HQ',
                'email_verified_at' => now(),
            ]
        );

        // Branches
        $branches = [
            ['name' => 'ChammanBiryani — Haripur', 'slug' => 'haripur', 'city' => 'Haripur', 'address' => 'GT Road, Haripur', 'phone' => '0995-1111111'],
            ['name' => 'ChammanBiryani — Islamabad', 'slug' => 'islamabad', 'city' => 'Islamabad', 'address' => 'F-7 Markaz, Islamabad', 'phone' => '051-2222222'],
        ];

        $branchModels = [];
        foreach ($branches as $b) {
            $branchModels[] = Branch::updateOrCreate(['slug' => $b['slug']], $b + ['is_active' => true]);
        }

        // Branch Admins
        User::updateOrCreate(
            ['email' => 'haripur@chammanbiryani.test'],
            [
                'name' => 'Haripur Branch Admin',
                'password' => Hash::make('password'),
                'role' => 'branch_admin',
                'branch_id' => $branchModels[0]->id,
                'phone' => '0301-1111111',
                'address' => 'GT Road, Haripur',
                'email_verified_at' => now(),
            ]
        );
        User::updateOrCreate(
            ['email' => 'islamabad@chammanbiryani.test'],
            [
                'name' => 'Islamabad Branch Admin',
                'password' => Hash::make('password'),
                'role' => 'branch_admin',
                'branch_id' => $branchModels[1]->id,
                'phone' => '0302-2222222',
                'address' => 'F-7 Markaz, Islamabad',
                'email_verified_at' => now(),
            ]
        );

        // Sample Customer
        User::updateOrCreate(
            ['email' => 'customer@chammanbiryani.test'],
            [
                'name' => 'Sample Customer',
                'password' => Hash::make('password'),
                'role' => 'customer',
                'branch_id' => null,
                'phone' => '0333-3333333',
                'address' => 'Customer Address',
                'email_verified_at' => now(),
            ]
        );

        // Categories
        $categories = [
            ['name' => 'Biryani', 'slug' => 'biryani', 'image' => 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600'],
            ['name' => 'Drinks', 'slug' => 'drinks', 'image' => 'https://images.unsplash.com/photo-1437418747212-8d9709afab22?w=600'],
            ['name' => 'Raita', 'slug' => 'raita', 'image' => 'https://images.unsplash.com/photo-1626200926749-cd3e7f9f0bbc?w=600'],
        ];

        $catModels = [];
        foreach ($categories as $c) {
            $catModels[$c['slug']] = Category::updateOrCreate(['slug' => $c['slug']], $c);
        }

        // Drink size variants — three sizes per drink.
        $drinks = [
            ['base' => 'Pepsi', 'image' => 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=800', 'desc' => 'Refreshing Pepsi cola — chilled and ready to pair with your biryani.'],
            ['base' => 'Sting', 'image' => 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=800', 'desc' => 'Energy drink with a citrus kick — your boost in a bottle.'],
            ['base' => 'Mountain Dew', 'image' => 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=800', 'desc' => 'Mountain Dew — bold citrus soda, served chilled.'],
        ];
        $drinkSizes = [
            'Regular' => ['Pepsi' => 60,  'Sting' => 80,  'Mountain Dew' => 60],
            '1 L'     => ['Pepsi' => 150, 'Sting' => 200, 'Mountain Dew' => 150],
            '1.5 L'   => ['Pepsi' => 220, 'Sting' => 280, 'Mountain Dew' => 220],
        ];

        $productCatalog = [
            ['name' => 'Chicken Biryani', 'category' => 'biryani', 'price' => 850, 'discount' => 750, 'featured' => true, 'image' => 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800', 'desc' => 'Aromatic basmati rice layered with spiced chicken — our signature dish, slow-cooked in copper handis over charcoal.'],
            ['name' => 'Cucumber Raita', 'category' => 'raita', 'price' => 120, 'discount' => null, 'featured' => true, 'image' => 'https://images.unsplash.com/photo-1626200926749-cd3e7f9f0bbc?w=800', 'desc' => 'Cool yogurt raita with grated cucumber, mint and a hint of cumin — a cooling classic.'],
        ];

        // Mark Regular Pepsi as featured so the home page shows it as the Drinks card.
        foreach ($drinkSizes as $sizeLabel => $prices) {
            foreach ($drinks as $drink) {
                $productCatalog[] = [
                    'name' => "{$drink['base']} - {$sizeLabel}",
                    'category' => 'drinks',
                    'price' => $prices[$drink['base']],
                    'discount' => null,
                    'featured' => $drink['base'] === 'Pepsi' && $sizeLabel === 'Regular',
                    'image' => $drink['image'],
                    'desc' => $drink['desc'],
                ];
            }
        }

        foreach ($branchModels as $branch) {
            foreach ($productCatalog as $p) {
                Product::updateOrCreate(
                    ['branch_id' => $branch->id, 'slug' => Str::slug($p['name'])],
                    [
                        'category_id' => $catModels[$p['category']]->id,
                        'name' => $p['name'],
                        'description' => $p['desc'],
                        'price' => $p['price'],
                        'discount_price' => $p['discount'],
                        'image' => $p['image'],
                        'is_featured' => $p['featured'],
                        'is_active' => true,
                        'stock' => 100,
                    ]
                );
            }
        }
    }
}
