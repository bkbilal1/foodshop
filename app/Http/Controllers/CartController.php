<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function index(Request $request): Response
    {
        $cart = $request->session()->get('cart', []);
        $items = [];
        $subtotal = 0.0;

        foreach ($cart as $productId => $row) {
            $product = Product::with('branch')->find($productId);
            if (! $product) {
                continue;
            }
            $unit = (float) ($product->discount_price ?? $product->price);
            $line = $unit * (int) $row['quantity'];
            $subtotal += $line;
            $items[] = [
                'product' => $product,
                'quantity' => (int) $row['quantity'],
                'unit_price' => $unit,
                'line_total' => $line,
            ];
        }

        return Inertia::render('cart/index', [
            'items' => $items,
            'subtotal' => $subtotal,
            'deliveryFee' => $items ? 100.0 : 0.0,
            'total' => $items ? $subtotal + 100.0 : 0.0,
        ]);
    }

    public function add(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'nullable|integer|min:1|max:50',
        ]);

        $product = Product::findOrFail($data['product_id']);
        $cart = $request->session()->get('cart', []);

        // Enforce single-branch carts
        if (! empty($cart)) {
            $existingProductId = array_key_first($cart);
            $existing = Product::find($existingProductId);
            if ($existing && $existing->branch_id !== $product->branch_id) {
                $cart = [];
            }
        }

        $qty = (int) ($data['quantity'] ?? 1);
        $cart[$product->id] = [
            'quantity' => isset($cart[$product->id]) ? $cart[$product->id]['quantity'] + $qty : $qty,
        ];
        $request->session()->put('cart', $cart);

        return back()->with('success', "Added '{$product->name}' to cart.");
    }

    public function update(Request $request, int $productId): RedirectResponse
    {
        $data = $request->validate(['quantity' => 'required|integer|min:0|max:50']);
        $cart = $request->session()->get('cart', []);

        if ($data['quantity'] === 0) {
            unset($cart[$productId]);
        } elseif (isset($cart[$productId])) {
            $cart[$productId]['quantity'] = $data['quantity'];
        }
        $request->session()->put('cart', $cart);

        return back();
    }

    public function remove(Request $request, int $productId): RedirectResponse
    {
        $cart = $request->session()->get('cart', []);
        unset($cart[$productId]);
        $request->session()->put('cart', $cart);

        return back()->with('success', 'Item removed.');
    }

    public function clear(Request $request): RedirectResponse
    {
        $request->session()->forget('cart');

        return back();
    }

    public function bundle(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1|max:50',
            'addons' => 'nullable|array',
            'addons.*.product_id' => 'required|integer|exists:products,id',
            'addons.*.quantity' => 'required|integer|min:1|max:50',
            'proceed' => 'nullable|boolean',
        ]);

        $main = Product::findOrFail($data['product_id']);

        // Resolve addons (de-duped, current product excluded)
        $addonRows = collect($data['addons'] ?? [])
            ->filter(fn ($row) => (int) $row['product_id'] !== $main->id)
            ->groupBy('product_id')
            ->map(fn ($rows) => $rows->sum('quantity'));

        $addonProducts = $addonRows->isNotEmpty()
            ? Product::whereIn('id', $addonRows->keys())->get()->keyBy('id')
            : collect();

        // Enforce single-branch carts (clear if switching branches).
        $cart = $request->session()->get('cart', []);
        if (! empty($cart)) {
            $existing = Product::find(array_key_first($cart));
            if ($existing && $existing->branch_id !== $main->branch_id) {
                $cart = [];
            }
        }

        $cart[$main->id] = [
            'quantity' => isset($cart[$main->id])
                ? $cart[$main->id]['quantity'] + (int) $data['quantity']
                : (int) $data['quantity'],
        ];

        foreach ($addonRows as $addonId => $qty) {
            $addon = $addonProducts->get($addonId);
            if (! $addon || $addon->branch_id !== $main->branch_id) {
                continue;
            }
            $cart[$addon->id] = [
                'quantity' => isset($cart[$addon->id])
                    ? $cart[$addon->id]['quantity'] + (int) $qty
                    : (int) $qty,
            ];
        }

        $request->session()->put('cart', $cart);

        if (! empty($data['proceed'])) {
            if (! $request->user()) {
                return redirect()->route('login')->with('success', 'Sign in to complete your order.');
            }

            return redirect()->route('checkout.show');
        }

        return back()->with('success', "Added '{$main->name}' to cart.");
    }
}
