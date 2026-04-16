<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        if ($user->isSuperAdmin()) {
            $stats = [
                ['label' => 'Branches', 'value' => Branch::count()],
                ['label' => 'Users', 'value' => User::count()],
                ['label' => 'Products', 'value' => Product::count()],
                ['label' => 'Orders', 'value' => Order::count()],
                ['label' => 'Revenue (Rs)', 'value' => number_format((float) Order::where('status', '!=', 'cancelled')->sum('total'), 0)],
            ];
            $recentOrders = Order::with(['branch', 'user'])->latest()->limit(8)->get();
        } elseif ($user->isBranchAdmin()) {
            $branchId = $user->branch_id;
            $stats = [
                ['label' => 'My Products', 'value' => Product::where('branch_id', $branchId)->count()],
                ['label' => 'My Orders', 'value' => Order::where('branch_id', $branchId)->count()],
                ['label' => 'Pending Orders', 'value' => Order::where('branch_id', $branchId)->where('status', 'pending')->count()],
                ['label' => 'Revenue (Rs)', 'value' => number_format((float) Order::where('branch_id', $branchId)->where('status', '!=', 'cancelled')->sum('total'), 0)],
            ];
            $recentOrders = Order::with(['user'])->where('branch_id', $branchId)->latest()->limit(8)->get();
        } else {
            $stats = [
                ['label' => 'My Orders', 'value' => Order::where('user_id', $user->id)->count()],
                ['label' => 'Pending', 'value' => Order::where('user_id', $user->id)->where('status', 'pending')->count()],
                ['label' => 'Delivered', 'value' => Order::where('user_id', $user->id)->where('status', 'delivered')->count()],
            ];
            $recentOrders = Order::with('branch')->where('user_id', $user->id)->latest()->limit(8)->get();
        }

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentOrders' => $recentOrders,
            'role' => $user->role,
        ]);
    }
}
