<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        $cart = $request->session()->get('cart', []);
        if (empty($cart)) {
            return redirect()->route('menu.index')->with('error', 'Your cart is empty.');
        }

        $user = $request->user();
        $items = [];
        $subtotal = 0.0;
        $branch = null;
        foreach ($cart as $pid => $row) {
            $p = Product::with('branch')->find($pid);
            if (! $p) {
                continue;
            }
            if (! $branch) {
                $branch = $p->branch;
            }
            $unit = (float) ($p->discount_price ?? $p->price);
            $line = $unit * (int) $row['quantity'];
            $subtotal += $line;
            $items[] = ['product' => $p, 'quantity' => (int) $row['quantity'], 'unit_price' => $unit, 'line_total' => $line];
        }

        return Inertia::render('checkout/index', [
            'items' => $items,
            'subtotal' => $subtotal,
            'deliveryFee' => 100.0,
            'total' => $subtotal + 100.0,
            'branch' => $branch,
            'profile' => [
                'name' => $user->name,
                'phone' => $user->phone,
                'address' => $user->address,
            ],
        ]);
    }

    public function place(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'customer_name' => 'required|string|max:120',
            'customer_phone' => 'required|string|max:30',
            'customer_address' => 'required|string|max:255',
            'notes' => 'nullable|string|max:500',
            'payment_method' => 'required|in:cod,card,upi',
        ]);

        $cart = $request->session()->get('cart', []);
        if (empty($cart)) {
            return redirect()->route('menu.index')->with('error', 'Your cart is empty.');
        }

        $products = Product::whereIn('id', array_keys($cart))->get()->keyBy('id');
        if ($products->isEmpty()) {
            return redirect()->route('menu.index')->with('error', 'Cart products no longer exist.');
        }

        $branchId = $products->first()->branch_id;
        $subtotal = 0.0;
        $lines = [];
        foreach ($cart as $pid => $row) {
            $p = $products->get($pid);
            if (! $p) {
                continue;
            }
            $unit = (float) ($p->discount_price ?? $p->price);
            $qty = (int) $row['quantity'];
            $lineTotal = $unit * $qty;
            $subtotal += $lineTotal;
            $lines[] = [
                'product_id' => $p->id,
                'product_name' => $p->name,
                'unit_price' => $unit,
                'quantity' => $qty,
                'line_total' => $lineTotal,
            ];
        }

        $deliveryFee = 100.0;
        $total = $subtotal + $deliveryFee;

        $order = DB::transaction(function () use ($request, $data, $branchId, $subtotal, $deliveryFee, $total, $lines) {
            $order = Order::create([
                'order_number' => 'CB-' . strtoupper(uniqid()),
                'user_id' => $request->user()->id,
                'branch_id' => $branchId,
                'status' => 'pending',
                'subtotal' => $subtotal,
                'delivery_fee' => $deliveryFee,
                'total' => $total,
                'customer_name' => $data['customer_name'],
                'customer_phone' => $data['customer_phone'],
                'customer_address' => $data['customer_address'],
                'notes' => $data['notes'] ?? null,
                'payment_method' => $data['payment_method'],
            ]);
            foreach ($lines as $line) {
                OrderItem::create($line + ['order_id' => $order->id]);
            }

            return $order;
        });

        $request->session()->forget('cart');

        return redirect()->route('orders.show', $order)->with('success', 'Order placed successfully!');
    }
}
