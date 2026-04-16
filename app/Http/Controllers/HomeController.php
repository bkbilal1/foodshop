<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\Category;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $topProducts = Product::with('branch')
            ->where('is_active', true)
            ->orderByDesc('is_featured')
            ->orderByDesc('id')
            ->limit(6)
            ->get();

        $featuredProducts = Product::with('branch')
            ->where('is_active', true)
            ->where('is_featured', true)
            ->limit(4)
            ->get();

        $categories = Category::orderBy('name')->get();
        $branches = Branch::where('is_active', true)->get();

        return Inertia::render('welcome', [
            'topProducts' => $topProducts,
            'featuredProducts' => $featuredProducts,
            'categories' => $categories,
            'branches' => $branches,
        ]);
    }
}
