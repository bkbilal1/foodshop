<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function show(Product $product): Response
    {
        abort_unless($product->is_active, 404);
        $product->load(['branch', 'category']);

        // Drinks and raita are addons only on a main course (e.g. biryani) page.
        // Don't suggest a drink as an addon when you're already viewing a drink.
        $isAddonProduct = in_array($product->category?->slug, ['drinks', 'raita'], true);

        if ($isAddonProduct) {
            $drinks = collect();
            $raita = collect();
        } else {
            $addonCategoryIds = Category::whereIn('slug', ['drinks', 'raita'])->pluck('id', 'slug');

            $drinks = $addonCategoryIds->has('drinks')
                ? Product::where('branch_id', $product->branch_id)
                    ->where('category_id', $addonCategoryIds['drinks'])
                    ->where('is_active', true)
                    ->where('id', '!=', $product->id)
                    ->orderBy('name')
                    ->get()
                : collect();

            $raita = $addonCategoryIds->has('raita')
                ? Product::where('branch_id', $product->branch_id)
                    ->where('category_id', $addonCategoryIds['raita'])
                    ->where('is_active', true)
                    ->where('id', '!=', $product->id)
                    ->orderBy('name')
                    ->get()
                : collect();
        }

        $related = Product::where('branch_id', $product->branch_id)
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->where('is_active', true)
            ->limit(4)
            ->get();

        return Inertia::render('products/show', [
            'product' => $product,
            'drinks' => $drinks,
            'raita' => $raita,
            'related' => $related,
        ]);
    }
}
