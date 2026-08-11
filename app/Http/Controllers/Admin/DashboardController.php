<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Payment;
use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $now = now();
        $hasPaymentStatus = Schema::hasColumn('payments', 'status');
        $hasPaymentPlanName = Schema::hasColumn('payments', 'plan_name');
        $hasPaymentBillingPeriod = Schema::hasColumn('payments', 'billing_period');
        $hasPaymentContactEmail = Schema::hasColumn('payments', 'contact_email');

        $paidPayments = Payment::query();

        if ($hasPaymentStatus) {
            $paidPayments->where(function ($query) {
                $query->whereNull('status')->orWhere('status', 'paid');
            });
        }

        $totalUsers = User::count();
        $activeSubscriptions = User::query()
            ->where('is_subscribed', true)
            ->where(function ($query) use ($now) {
                $query->whereNull('subscription_ends_at')->orWhere('subscription_ends_at', '>', $now);
            })
            ->count();

        $totalRevenue = (clone $paidPayments)->sum('amount');
        $currentMonthRevenue = (clone $paidPayments)
            ->where('created_at', '>=', $now->copy()->startOfMonth())
            ->sum('amount');
        $previousMonthRevenue = (clone $paidPayments)
            ->whereBetween('created_at', [
                $now->copy()->subMonthNoOverflow()->startOfMonth(),
                $now->copy()->startOfMonth(),
            ])
            ->sum('amount');

        $monthlyGrowth = $previousMonthRevenue > 0
            ? round((($currentMonthRevenue - $previousMonthRevenue) / $previousMonthRevenue) * 100, 1)
            : null;

        $subscriptionCounts = User::query()
            ->select('subscription_tier', DB::raw('count(*) as total'))
            ->where('is_subscribed', true)
            ->groupBy('subscription_tier')
            ->pluck('total', 'subscription_tier');

        $subscriptionBreakdown = [
            [
                'key' => 'express',
                'label' => '7-Day Express',
                'count' => (int) ($subscriptionCounts['express'] ?? 0),
            ],
            [
                'key' => '30_days',
                'label' => '30-Day Access',
                'count' => (int) ($subscriptionCounts['30_days'] ?? 0),
            ],
            [
                'key' => 'lifetime',
                'label' => 'Lifetime Unlimited',
                'count' => (int) ($subscriptionCounts['lifetime'] ?? 0),
            ],
        ];

        $monthLabels = collect(range(5, 0))
            ->map(fn (int $offset) => $now->copy()->subMonthsNoOverflow($offset)->startOfMonth())
            ->push($now->copy()->startOfMonth());

        $revenueByMonth = (clone $paidPayments)
            ->where('created_at', '>=', $now->copy()->subMonthsNoOverflow(5)->startOfMonth())
            ->get(['amount', 'created_at'])
            ->groupBy(fn (Payment $payment) => $payment->created_at?->copy()->startOfMonth()->format('Y-m-01'))
            ->map(fn ($payments) => (float) $payments->sum('amount'));

        $revenueTimeline = $monthLabels
            ->map(function (CarbonInterface $month) use ($revenueByMonth) {
                $key = $month->format('Y-m-01');

                return [
                    'label' => $month->format('M Y'),
                    'shortLabel' => $month->format('M'),
                    'total' => (float) ($revenueByMonth[$key] ?? 0),
                ];
            })
            ->values();

        $courseCounts = Course::query()
            ->select('province_id', DB::raw('count(*) as total'))
            ->groupBy('province_id')
            ->pluck('total', 'province_id');

        $quizCounts = Quiz::query()
            ->join('courses', 'courses.id', '=', 'quizzes.course_id')
            ->select('courses.province_id', DB::raw('count(quizzes.id) as total'))
            ->groupBy('courses.province_id')
            ->pluck('total', 'province_id');

        $questionCounts = Question::query()
            ->join('courses', 'courses.id', '=', 'questions.course_id')
            ->select('courses.province_id', DB::raw('count(questions.id) as total'))
            ->groupBy('courses.province_id')
            ->pluck('total', 'province_id');

        $provinceRevenue = (clone $paidPayments)
            ->select('province_id', DB::raw('sum(amount) as total'), DB::raw('count(*) as sales'))
            ->groupBy('province_id')
            ->get()
            ->keyBy('province_id');

        $provinceBreakdown = Province::query()
            ->orderBy('name')
            ->get(['id', 'name', 'code'])
            ->map(function (Province $province) use ($courseCounts, $quizCounts, $questionCounts, $provinceRevenue) {
                $revenue = $provinceRevenue->get($province->id);

                return [
                    'id' => $province->id,
                    'name' => $province->name,
                    'code' => $province->code,
                    'courses' => (int) ($courseCounts[$province->id] ?? 0),
                    'quizzes' => (int) ($quizCounts[$province->id] ?? 0),
                    'questions' => (int) ($questionCounts[$province->id] ?? 0),
                    'sales' => (int) ($revenue?->sales ?? 0),
                    'revenue' => (float) ($revenue?->total ?? 0),
                ];
            })
            ->sortByDesc('revenue')
            ->values()
            ->take(8);

        $recentUsers = User::query()
            ->latest()
            ->limit(5)
            ->get([
                'id',
                'name',
                'email',
                'created_at',
                'is_subscribed',
                'subscription_tier',
            ])
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'created_at' => optional($user->created_at)->toIso8601String(),
                'subscription_tier' => $user->subscription_tier,
                'is_subscribed' => $user->is_subscribed,
            ])
            ->values();

        $recentPayments = (clone $paidPayments)
            ->with('province:id,name')
            ->latest()
            ->limit(5)
            ->get(array_values(array_filter([
                'id',
                'province_id',
                'amount',
                $hasPaymentPlanName ? 'plan_name' : null,
                $hasPaymentBillingPeriod ? 'billing_period' : null,
                'created_at',
                $hasPaymentContactEmail ? 'contact_email' : null,
            ])))
            ->map(fn (Payment $payment) => [
                'id' => $payment->id,
                'province' => $payment->province?->name ?? 'Unknown province',
                'amount' => (float) $payment->amount,
                'plan_name' => $hasPaymentPlanName ? $payment->plan_name : null,
                'billing_period' => $hasPaymentBillingPeriod ? $payment->billing_period : null,
                'contact_email' => $hasPaymentContactEmail ? $payment->contact_email : null,
                'created_at' => optional($payment->created_at)->toIso8601String(),
            ])
            ->values();

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'totalUsers' => $totalUsers,
                'activeSubscriptions' => $activeSubscriptions,
                'totalRevenue' => (float) $totalRevenue,
                'currentMonthRevenue' => (float) $currentMonthRevenue,
                'monthlyGrowth' => $monthlyGrowth,
                'provinceCount' => Province::count(),
                'courseCount' => Course::count(),
                'quizCount' => Quiz::count(),
                'questionCount' => Question::count(),
            ],
            'subscriptionBreakdown' => $subscriptionBreakdown,
            'revenueTimeline' => $revenueTimeline,
            'provinceBreakdown' => $provinceBreakdown,
            'recentUsers' => $recentUsers,
            'recentPayments' => $recentPayments,
        ]);
    }
}
