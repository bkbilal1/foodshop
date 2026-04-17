<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\Category;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    private const CATEGORY_ORDER = ['biryani', 'drinks', 'raita'];

    public function index(): Response
    {
        // One representative (featured if any, then alphabetical) per category
        // from the first active branch — ordered Biryani → Drinks → Raita.
        $branch = Branch::where('is_active', true)->first();

        $categories = Category::all()->sortBy(function ($c) {
            $idx = array_search($c->slug, self::CATEGORY_ORDER, true);
            return $idx === false ? 99 : $idx;
        })->values();

        $topProducts = $categories->map(function ($cat) use ($branch) {
            return Product::with(['branch', 'category'])
                ->where('is_active', true)
                ->when($branch, fn ($q) => $q->where('branch_id', $branch->id))
                ->where('category_id', $cat->id)
                ->orderByDesc('is_featured')
                ->orderBy('name')
                ->first();
        })->filter()->values();

        $orderedCategoryIds = $categories->pluck('id')->implode(',');
        $featuredQuery = Product::with(['branch', 'category'])
            ->where('is_active', true)
            ->where('is_featured', true)
            ->when($branch, fn ($q) => $q->where('branch_id', $branch->id));

        if ($orderedCategoryIds !== '') {
            $featuredQuery->orderByRaw("FIELD(category_id, {$orderedCategoryIds})");
        }

        $featuredProducts = $featuredQuery->limit(4)->get();

        $branches = Branch::where('is_active', true)->get();

        return Inertia::render('welcome', [
            'topProducts' => $topProducts,
            'featuredProducts' => $featuredProducts,
            'categories' => $categories,
            'branches' => $branches,
        ]);
    }
}
