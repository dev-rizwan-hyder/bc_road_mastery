<?php

namespace App\Http\Controllers;

use App\Models\Attempt;
use App\Models\Province;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            return redirect()->route('admin.dashboard');
        }

        $attempts = Attempt::with(['quiz.course.province'])
            ->where('user_id', $user->id)
            ->latest()
            ->get();

        $subscription = $user->activeSubscription();
        $canDownloadMaterials = $user->hasActiveSubscription();

        return Inertia::render('dashboard', [
            'student' => [
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
            'stats' => [
                'total_attempts' => $attempts->count(),
                'passed_count' => $attempts->where('passed', true)->count(),
                'average_score' => $attempts->count() > 0 ? round($attempts->avg('score'), 2) : 0,
                'best_score' => $attempts->count() > 0 ? $attempts->max('score') : 0,
                'free_quizzes_remaining' => -1,
                'is_premium' => $user->hasActiveSubscription(),
            ],
            'subscription' => $subscription ? [
                'plan_name' => $subscription->getPlanDisplayName(),
                'days_remaining' => $subscription->daysRemaining(),
                'expires_at' => $subscription->expires_at?->format('Y-m-d'),
            ] : null,
            'recentAttempts' => $attempts
                ->take(5)
                ->map(function (Attempt $attempt) use ($canDownloadMaterials, $user) {
                    $quiz = $attempt->quiz;
                    $questionIds = collect($attempt->detail_json ?? [])
                        ->pluck('question_id')
                        ->filter(fn ($id) => is_numeric($id))
                        ->map(fn ($id) => (int) $id)
                        ->unique()
                        ->values();
                    $provinceAllowed = $user->province_id && $quiz?->course?->province_id === $user->province_id;
                    $canDownloadAttempt = $canDownloadMaterials && $quiz && $provinceAllowed;
                    $questionQuery = $questionIds->count() === 20
                        ? ['questions' => $questionIds->implode(',')]
                        : [];
                    $resultSheetUrl = null;

                    if ($canDownloadAttempt) {
                        $resultSheetUrl = $questionIds->isNotEmpty()
                            ? route('quiz.results.download', $attempt)
                            : route('quiz.cheatsheet', ['quiz' => $quiz]);
                    }

                    return [
                        'id' => $attempt->id,
                        'quiz_id' => $attempt->quiz_id,
                        'quiz_title' => $quiz?->title ?? 'Practice quiz',
                        'province' => $quiz?->course?->province?->name,
                        'score' => (float) $attempt->score,
                        'passed' => (bool) $attempt->passed,
                        'completed_at' => optional($attempt->created_at)->toIso8601String(),
                        'quiz_download_url' => $canDownloadAttempt
                            ? route('quiz.download', ['quiz' => $quiz, ...$questionQuery])
                            : null,
                        'result_sheet_url' => $resultSheetUrl,
                    ];
                })
                ->values(),
            'provinces' => Province::publicCatalog()
                ->orderBy('name')
                ->get(['name', 'slug', 'code'])
                ->values(),
        ]);
    }
}
