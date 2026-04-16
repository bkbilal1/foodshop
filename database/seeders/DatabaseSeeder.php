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
            ['name' => 'ChammanBiryani — Lahore Main', 'slug' => 'lahore-main', 'city' => 'Lahore', 'address' => 'Liberty Market, Lahore', 'phone' => '042-1111111'],
            ['name' => 'ChammanBiryani — Karachi DHA', 'slug' => 'karachi-dha', 'city' => 'Karachi', 'address' => 'DHA Phase 6, Karachi', 'phone' => '021-2222222'],
        ];

        $branchModels = [];
        foreach ($branches as $b) {
            $branchModels[] = Branch::updateOrCreate(['slug' => $b['slug']], $b + ['is_active' => true]);
        }

        // Branch Admins
        User::updateOrCreate(
            ['email' => 'lahore@chammanbiryani.test'],
            [
                'name' => 'Lahore Branch Admin',
                'password' => Hash::make('password'),
                'role' => 'branch_admin',
                'branch_id' => $branchModels[0]->id,
                'phone' => '0301-1111111',
                'address' => 'Liberty, Lahore',
                'email_verified_at' => now(),
            ]
        );
        User::updateOrCreate(
            ['email' => 'karachi@chammanbiryani.test'],
            [
                'name' => 'Karachi Branch Admin',
                'password' => Hash::make('password'),
                'role' => 'branch_admin',
                'branch_id' => $branchModels[1]->id,
                'phone' => '0302-2222222',
                'address' => 'DHA, Karachi',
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
            ['name' => 'BBQ & Grills', 'slug' => 'bbq-grills', 'image' => 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600'],
            ['name' => 'Karahi & Curry', 'slug' => 'karahi-curry', 'image' => 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600'],
            ['name' => 'Breads', 'slug' => 'breads', 'image' => 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600'],
            ['name' => 'Desserts', 'slug' => 'desserts', 'image' => 'https://images.unsplash.com/photo-1606471191009-63994c53433b?w=600'],
            ['name' => 'Beverages', 'slug' => 'beverages', 'image' => 'https://images.unsplash.com/photo-1437418747212-8d9709afab22?w=600'],
        ];

        $catModels = [];
        foreach ($categories as $c) {
            $catModels[$c['slug']] = Category::updateOrCreate(['slug' => $c['slug']], $c);
        }

        // Sample products per branch
        $productCatalog = [
            ['name' => 'Chicken Biryani (Full)', 'category' => 'biryani', 'price' => 850, 'discount' => 750, 'featured' => true, 'image' => 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800', 'desc' => 'Aromatic basmati rice layered with spiced chicken, our signature dish.'],
            ['name' => 'Mutton Biryani (Full)', 'category' => 'biryani', 'price' => 1200, 'discount' => null, 'featured' => true, 'image' => 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=800', 'desc' => 'Slow-cooked tender mutton with fragrant basmati rice and saffron.'],
            ['name' => 'Beef Biryani (Half)', 'category' => 'biryani', 'price' => 600, 'discount' => null, 'featured' => false, 'image' => 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800', 'desc' => 'Spicy beef biryani with traditional Lahori flavour.'],
            ['name' => 'Chicken Tikka', 'category' => 'bbq-grills', 'price' => 450, 'discount' => 399, 'featured' => true, 'image' => 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=800', 'desc' => 'Charcoal grilled chicken marinated overnight in yogurt and spices.'],
            ['name' => 'Seekh Kebab', 'category' => 'bbq-grills', 'price' => 350, 'discount' => null, 'featured' => false, 'image' => 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800', 'desc' => 'Minced beef seekh kebabs char-grilled to perfection.'],
            ['name' => 'Chicken Karahi', 'category' => 'karahi-curry', 'price' => 1100, 'discount' => null, 'featured' => true, 'image' => 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800', 'desc' => 'Wok-fried chicken with tomatoes, ginger, and green chillies.'],
            ['name' => 'Garlic Naan', 'category' => 'breads', 'price' => 80, 'discount' => null, 'featured' => false, 'image' => 'https://images.unsplash.com/photo-1601050690294-e0b00cd14a87?w=800', 'desc' => 'Soft naan brushed with garlic butter, baked in tandoor.'],
            ['name' => 'Roghni Naan', 'category' => 'breads', 'price' => 100, 'discount' => null, 'featured' => false, 'image' => 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800', 'desc' => 'Traditional Lahori naan topped with sesame seeds.'],
            ['name' => 'Gulab Jamun (4pcs)', 'category' => 'desserts', 'price' => 250, 'discount' => null, 'featured' => true, 'image' => 'https://images.unsplash.com/photo-1606471191009-63994c53433b?w=800', 'desc' => 'Soft milk dumplings soaked in fragrant rose syrup.'],
            ['name' => 'Kheer', 'category' => 'desserts', 'price' => 200, 'discount' => null, 'featured' => false, 'image' => 'https://images.unsplash.com/photo-1568051243851-f9b136146e97?w=800', 'desc' => 'Slow-cooked rice pudding with cardamom and pistachios.'],
            ['name' => 'Mango Lassi', 'category' => 'beverages', 'price' => 220, 'discount' => 180, 'featured' => false, 'image' => 'https://images.unsplash.com/photo-1571805341302-f857839ea141?w=800', 'desc' => 'Thick, creamy mango lassi blended with yogurt.'],
            ['name' => 'Fresh Lime Soda', 'category' => 'beverages', 'price' => 150, 'discount' => null, 'featured' => false, 'image' => 'https://images.unsplash.com/photo-1437418747212-8d9709afab22?w=800', 'desc' => 'Refreshing lime soda — sweet, salty, or mixed.'],
        ];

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
