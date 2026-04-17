<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    private const CATEGORY_ORDER = ['biryani', 'drinks', 'raita'];

    public function index(Request $request): Response
    {
        $branches = Branch::where('is_active', true)->get();

        // Categories sorted in our preferred display order.
        $categories = Category::all()->sortBy(function ($c) {
            $idx = array_search($c->slug, self::CATEGORY_ORDER, true);
            return $idx === false ? 99 : $idx;
        })->values();

        $branchId = $request->integer('branch') ?: $branches->first()?->id;
        $hasCategoryFilter = $request->filled('category');
        $hasSearch = $request->filled('q');

        $products = collect();
        $categoryCards = collect();

        if ($hasCategoryFilter || $hasSearch) {
            // Drilled-in view: list every product matching the filter.
            $query = Product::with(['category', 'branch'])
                ->where('is_active', true)
                ->where('branch_id', $branchId);

            if ($hasCategoryFilter) {
                $cat = Category::where('slug', $request->string('category'))->first();
                if ($cat) {
                    $query->where('category_id', $cat->id);
                }
            }

            if ($hasSearch) {
                $query->where('name', 'like', '%' . $request->string('q') . '%');
            }

            $products = $query->orderBy('name')->get();
        } else {
            // Default view: one card per category in order Biryani → Drinks → Raita.
            $categoryCards = $categories->map(function ($c) use ($branchId) {
                $count = Product::where('category_id', $c->id)
                    ->where('branch_id', $branchId)
                    ->where('is_active', true)
                    ->count();

                $sample = Product::where('category_id', $c->id)
                    ->where('branch_id', $branchId)
                    ->where('is_active', true)
                    ->orderByDesc('is_featured')
                    ->orderBy('name')
                    ->first();

                return [
                    'id' => $c->id,
                    'slug' => $c->slug,
                    'name' => $c->name,
                    'image' => $c->image ?? $sample?->image,
                    'product_count' => $count,
                    'sample_product_id' => $sample?->id,
                    'starting_price' => $sample ? (float) ($sample->discount_price ?? $sample->price) : null,
                ];
            })->filter(fn ($card) => $card['product_count'] > 0)->values();
        }

        return Inertia::render('menu/index', [
            'products' => $products,
            'categoryCards' => $categoryCards,
            'categories' => $categories,
            'branches' => $branches,
            'filters' => [
                'branch' => $branchId,
                'category' => $request->string('category')->toString(),
                'q' => $request->string('q')->toString(),
            ],
        ]);
    }
}
