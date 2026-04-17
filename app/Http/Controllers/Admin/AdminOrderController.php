<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminOrderController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $query = Order::with(['branch', 'user']);
        if ($user->isBranchAdmin()) {
            $query->where('branch_id', $user->branch_id);
        }

        return Inertia::render('admin/orders/index', [
            'orders' => $query->latest()->get(),
        ]);
    }

    public function show(Request $request, Order $order): Response
    {
        $this->authorizeBranch($request, $order);
        $order->load(['branch', 'user', 'items']);

        return Inertia::render('admin/orders/show', [
            'order' => $order,
        ]);
    }

    public function updateStatus(Request $request, Order $order): RedirectResponse
    {
        $this->authorizeBranch($request, $order);
        $data = $request->validate([
            'status' => 'required|in:pending,confirmed,preparing,out_for_delivery,delivered,cancelled',
            'cancellation_reason' => 'required_if:status,cancelled|nullable|string|max:500',
        ]);

        // Clear any previous reason if the order is moving back into a non-cancelled state.
        if ($data['status'] !== 'cancelled') {
            $data['cancellation_reason'] = null;
        }

        $order->update($data);

        return back()->with('success', 'Order status updated.');
    }

    private function authorizeBranch(Request $request, Order $order): void
    {
        if ($request->user()->isBranchAdmin() && $order->branch_id !== $request->user()->branch_id) {
            abort(403);
        }
    }
}
