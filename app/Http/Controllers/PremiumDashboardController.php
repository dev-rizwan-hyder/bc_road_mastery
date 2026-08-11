<?php

namespace App\Http\Controllers;

use App\Models\Attempt;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class PremiumDashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        // Get all quiz attempts with quiz information
        $attempts = Attempt::where('user_id', $user->id)
            ->with('quiz')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($attempt) {
                return [
                    'id' => $attempt->id,
                    'quiz_title' => $attempt->quiz->title,
                    'score' => $attempt->score,
                    'passed' => $attempt->passed,
                    'correct_count' => $attempt->correct_count,
                    'total_questions' => $attempt->quiz->questions()->count(),
                    'time_spent_seconds' => $attempt->time_spent_seconds,
                    'completed_at' => $attempt->created_at->format('Y-m-d H:i:s'),
                    'passing_score' => $attempt->quiz->passing_score ?? 80,
                ];
            });

        // Get active subscription
        $subscription = $user->activeSubscription();
        $subscriptionData = null;

        if ($subscription) {
            $subscriptionData = [
                'plan_name' => $subscription->getPlanDisplayName(),
                'plan_type' => $subscription->plan_type,
                'status' => $subscription->status,
                'days_remaining' => $subscription->daysRemaining(),
                'expires_at' => $subscription->expires_at?->format('Y-m-d'),
                'started_at' => $subscription->starts_at?->format('Y-m-d'),
            ];
        }

        // Calculate stats
        $stats = [
            'total_attempts' => $attempts->count(),
            'passed_count' => $attempts->where('passed', true)->count(),
            'average_score' => $attempts->count() > 0 ? round($attempts->avg('score'), 2) : 0,
            'best_score' => $attempts->count() > 0 ? $attempts->max('score') : 0,
        ];

        return Inertia::render('PremiumDashboard', [
            'subscription' => $subscriptionData,
            'attempts' => $attempts,
            'stats' => $stats,
        ]);
    }
}
