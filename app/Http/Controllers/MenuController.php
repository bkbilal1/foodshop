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
    public function index(Request $request): Response
    {
        $branches = Branch::where('is_active', true)->get();
        $categories = Category::orderBy('name')->get();

        $branchId = $request->integer('branch') ?: $branches->first()?->id;

        $query = Product::with(['category', 'branch'])
            ->where('is_active', true)
            ->where('branch_id', $branchId);

        if ($request->filled('category')) {
            $cat = Category::where('slug', $request->string('category'))->first();
            if ($cat) {
                $query->where('category_id', $cat->id);
            }
        }

        if ($request->filled('q')) {
            $query->where('name', 'like', '%' . $request->string('q') . '%');
        }

        return Inertia::render('menu/index', [
            'products' => $query->orderBy('name')->get(),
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
