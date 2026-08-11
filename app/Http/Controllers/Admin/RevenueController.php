<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Models\Course;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;

class RevenueController extends Controller
{
    public function index()
    {
        $totalUsers = User::count();
        $provinceCounts = Course::selectRaw('province_id, count(*) as count')->groupBy('province_id')->get();

        $paidPayments = Payment::query();

        if (Schema::hasColumn('payments', 'status')) {
            $paidPayments->where(function ($query) {
                $query->whereNull('status')->orWhere('status', 'paid');
            });
        }

        // Overall revenue
        $totalRevenue = (clone $paidPayments)->sum('amount');

        // Province wise revenue
        $provinceRevenue = (clone $paidPayments)->select('province_id', DB::raw('sum(amount) as total'))
            ->groupBy('province_id')
            ->get();

        // Period breakdowns
        $now = Carbon::now();
        $weekStart = $now->copy()->startOfWeek();
        $monthStart = $now->copy()->startOfMonth();
        $yearStart = $now->copy()->startOfYear();

        $weekly = (clone $paidPayments)->where('created_at', '>=', $weekStart)->sum('amount');
        $monthly = (clone $paidPayments)->where('created_at', '>=', $monthStart)->sum('amount');
        $yearly = (clone $paidPayments)->where('created_at', '>=', $yearStart)->sum('amount');

        return Inertia::render('admin/Revenue', [
            'totalUsers' => $totalUsers,
            'provinceCounts' => $provinceCounts,
            'totalRevenue' => $totalRevenue,
            'provinceRevenue' => $provinceRevenue,
            'weeklyRevenue' => $weekly,
            'monthlyRevenue' => $monthly,
            'yearlyRevenue' => $yearly,
        ]);
    }
}
