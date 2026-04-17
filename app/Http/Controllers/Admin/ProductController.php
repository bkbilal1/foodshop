<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $query = Product::with(['branch', 'category']);
        if ($user->isBranchAdmin()) {
            $query->where('branch_id', $user->branch_id);
        }

        return Inertia::render('admin/products/index', [
            'products' => $query->orderBy('branch_id')->orderBy('name')->get(),
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('admin/products/form', [
            'product' => null,
            'branches' => $request->user()->isSuperAdmin() ? Branch::orderBy('name')->get() : Branch::where('id', $request->user()->branch_id)->get(),
            'categories' => Category::orderBy('name')->get(),
            'lockedBranchId' => $request->user()->isBranchAdmin() ? $request->user()->branch_id : null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validateData($request);
        if ($request->user()->isBranchAdmin()) {
            $data['branch_id'] = $request->user()->branch_id;
        }
        $data['slug'] = Str::slug($data['name']) . '-' . Str::random(4);
        Product::create($data);

        return redirect()->route('admin.products.index')->with('success', 'Product created.');
    }

    public function edit(Request $request, Product $product): Response
    {
        $this->authorizeBranch($request, $product);

        return Inertia::render('admin/products/form', [
            'product' => $product,
            'branches' => $request->user()->isSuperAdmin() ? Branch::orderBy('name')->get() : Branch::where('id', $request->user()->branch_id)->get(),
            'categories' => Category::orderBy('name')->get(),
            'lockedBranchId' => $request->user()->isBranchAdmin() ? $request->user()->branch_id : null,
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $this->authorizeBranch($request, $product);
        $data = $this->validateData($request);
        if ($request->user()->isBranchAdmin()) {
            $data['branch_id'] = $request->user()->branch_id;
        }
        $product->update($data);

        return redirect()->route('admin.products.index')->with('success', 'Product updated.');
    }

    public function destroy(Request $request, Product $product): RedirectResponse
    {
        $this->authorizeBranch($request, $product);
        $product->delete();

        return back()->with('success', 'Product deleted.');
    }

    private function validateData(Request $request): array
    {
        return $request->validate([
            'branch_id' => 'required|exists:branches,id',
            'category_id' => 'nullable|exists:categories,id',
            'name' => 'required|string|max:120',
            'description' => 'nullable|string|max:1000',
            'price' => 'required|numeric|min:0',
            'discount_price' => 'nullable|numeric|min:0',
            'image' => 'nullable|string|max:500',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
            'stock' => 'required|integer|min:0',
        ]);
    }

    private function authorizeBranch(Request $request, Product $product): void
    {
        if ($request->user()->isBranchAdmin() && $product->branch_id !== $request->user()->branch_id) {
            abort(403);
        }
    }
}
