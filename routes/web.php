<?php

use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\ProvinceBookController;
use App\Http\Controllers\Admin\ProvinceController;
use App\Http\Controllers\Admin\ProvinceQuizProgramController;
use App\Http\Controllers\Admin\ProvinceQuizQuestionsController;
use App\Http\Controllers\Admin\QuestionController;
use App\Http\Controllers\Admin\RevenueController;
use App\Http\Controllers\Admin\SubscriptionPlanController;
use App\Http\Controllers\Admin\SubscriptionController as AdminSubscriptionController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PremiumDashboardController;
use App\Http\Controllers\PublicPageController;
use App\Http\Controllers\QuizController;
use App\Http\Controllers\StripeWebhookController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Middleware\EnsureAdmin;
use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\SubscriptionPlan;
use App\Services\ProvinceQuizTemplateService;
use App\Support\TrafficSignSvg;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Laravel\Fortify\Features;

// Public landing pages
Route::get('/', fn () => Inertia::render('HomePage', [
    'canRegister' => Features::enabled(Features::registration()),
    'plans' => SubscriptionPlan::publicPlans(),
]))->name('home');

// BC-only: No province listing page needed
// Route::get('/provinces', [PublicPageController::class, 'provinces'])->name('provinces');

// Books for British Columbia
Route::get('/books', [BookController::class, 'index'])->name('books.index');
Route::get('/books/cover', [BookController::class, 'cover'])->name('books.cover');
Route::get('/books/download', [BookController::class, 'download'])->name('books.download');
Route::get('/books/download-cheatsheet', [BookController::class, 'downloadCheatsheet'])->name('books.download-cheatsheet');
Route::get('/contact', [PublicPageController::class, 'contact'])->name('contact');
Route::get('/packages', fn () => Inertia::render('Packages', [
    'plans' => SubscriptionPlan::publicPlans(),
]))->name('packages');
Route::redirect('/pricing', '/packages');
Route::redirect('/about', '/');
Route::inertia('/refund', 'Refund')->name('refund');
Route::post('/stripe/webhook', StripeWebhookController::class)
    ->withoutMiddleware([VerifyCsrfToken::class])
    ->name('stripe.webhook');

Route::get('/question-images/{path}', function (string $path) {
    if (str_contains($path, '..') || ! str_starts_with($path, 'questions/')) {
        abort(404);
    }

    if (! Storage::disk('public')->exists($path)) {
        abort(404);
    }

    return response()->file(Storage::disk('public')->path($path), [
        'Cache-Control' => 'public, max-age=31536000',
    ]);
})->where('path', '.*')->name('question-images.show');

Route::get('/question-signs/{question}.svg', function (Question $question) {
    abort_unless($question->category === 'signs', 404);

    return response(TrafficSignSvg::forQuestion($question), 200, [
        'Cache-Control' => 'public, max-age=31536000',
        'Content-Type' => 'image/svg+xml; charset=UTF-8',
    ]);
})->name('question-signs.show');

// Province landing pages (BC-only)
Route::get('/province/{slug}', function ($slug, ProvinceQuizTemplateService $templates) {
    // For BC-only, only accept 'british-columbia' slug or redirect to it
    if ($slug !== 'british-columbia' && $slug !== 'bc') {
        return redirect()->route('province.show', ['slug' => 'british-columbia']);
    }

    $province = Province::ensureBritishColumbia();
    
    $course = $templates->ensureProvinceQuizData($province);
    $user = request()->user();
    $hasActiveSubscription = (bool) ($user?->hasActiveSubscription());
    // In BC-only mode, no province access restrictions
    $isPremiumUser = $hasActiveSubscription && $user?->province_id === $province->id;

    $freeQuizModels = Quiz::where('course_id', $course->id)
        ->where('access_level', 'free')
        ->orderBy('id')
        ->limit(3)
        ->get(['id', 'title']);

    $completedQuizIds = $user
        ? $user->attempts()
            ->whereIn('quiz_id', $freeQuizModels->pluck('id'))
            ->pluck('quiz_id')
            ->all()
        : [];

    $freeQuizzes = $freeQuizModels
        ->map(function (Quiz $quiz, int $index) use ($completedQuizIds) {
            $completed = in_array($quiz->id, $completedQuizIds, true);

            return [
                'id' => $quiz->id,
                'title' => 'Free Practice Quiz '.($index + 1),
                'completed' => $completed,
                'locked' => false,
                'lockReason' => $completed ? 'completed' : null,
            ];
        })
        ->values();

    $premiumQuizzes = Quiz::where('course_id', $course->id)
        ->where('access_level', 'premium')
        ->orderBy('id')
        ->get(['id', 'title', 'question_target', 'duration_seconds'])
        ->map(fn (Quiz $quiz, int $index) => [
            'id' => $quiz->id,
            'title' => 'Premium Practice Quiz '.($index + 1),
            'description' => $quiz->title,
            'questionTarget' => (int) ($quiz->question_target ?: 20),
            'durationMinutes' => (int) ceil(($quiz->duration_seconds ?: 360) / 60),
            'locked' => ! $isPremiumUser,
            'lockReason' => ! $isPremiumUser ? 'premium' : null,
        ])
        ->values();

    $rulesCourses = App\Models\Course::where('province_id', $province->id)
        ->where('is_premium_locked', true)
        ->get();

    $rulesQuizzes = Quiz::whereIn('course_id', $rulesCourses->pluck('id'))
        ->orderBy('id')
        ->get(['id', 'title', 'question_target', 'duration_seconds'])
        ->map(fn (Quiz $quiz) => [
            'id' => $quiz->id,
            'title' => $quiz->title,
            'description' => 'Comprehensive rules and regulations quiz.',
            'questionTarget' => (int) ($quiz->question_target ?: 20),
            'durationMinutes' => (int) ceil(($quiz->duration_seconds ?: 360) / 60),
            'locked' => ! $isPremiumUser,
            'lockReason' => ! $isPremiumUser ? 'premium' : null,
        ])
        ->values();

    return Inertia::render('ProvinceLanding', [
        'province' => $province,
        'freeQuizzes' => $freeQuizzes,
        'premiumQuizzes' => $premiumQuizzes,
        'rulesQuizzes' => $rulesQuizzes,
        'freeQuizRemaining' => null,
        'isAuthenticated' => (bool) $user,
        'isPremiumUser' => $isPremiumUser,
        'plans' => SubscriptionPlan::publicPlans(),
    ]);
})->name('province.show');

// Quiz routes enforce login and free/premium limits in the controller.
Route::get('/quiz/{id}', [QuizController::class, 'show'])->name('quiz.show');
Route::post('/quiz/{id}/submit', [QuizController::class, 'submit'])->name('quiz.submit');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Premium dashboard for subscribed users
    Route::get('/premium-dashboard', [PremiumDashboardController::class, 'index'])->name('premium.dashboard');
    Route::get('/premium-success', [SubscriptionController::class, 'success'])->name('premium.success');

    Route::get('/courses', [CourseController::class, 'index'])->name('courses');

    Route::get('/quiz-results/{attemptId}', [QuizController::class, 'results'])->name('quiz.results');
    Route::get('/quiz-results/{attempt}/download', [QuizController::class, 'downloadResultSheet'])->name('quiz.results.download');
    Route::get('/quiz/{quiz}/download', [QuizController::class, 'downloadQuiz'])->name('quiz.download');
    Route::get('/quiz/{quiz}/cheatsheet', [QuizController::class, 'downloadCheatSheet'])->name('quiz.cheatsheet');

    Route::get('/subscribe', [SubscriptionController::class, 'index'])->name('subscribe');
    Route::get('/subscribe/{plan}', [SubscriptionController::class, 'showCheckout'])->name('subscribe.checkout');
    Route::post('/subscribe/upgrade', [SubscriptionController::class, 'upgrade'])->name('subscribe.upgrade');

    Route::post('/subscribe/payment-intent/{plan}', [SubscriptionController::class, 'paymentIntent'])->name('subscribe.payment-intent');
    Route::post('/subscribe/checkout/{plan}', [SubscriptionController::class, 'checkout'])->name('subscribe.checkout.process');
});
Route::middleware(['auth', 'verified', EnsureAdmin::class])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

    Route::get('/questions', [QuestionController::class, 'index'])->name('questions.index');
    Route::post('/questions', [QuestionController::class, 'store'])->name('questions.store');
    Route::post('/questions/bulk-destroy', [QuestionController::class, 'bulkDestroy'])->name('questions.bulk-destroy');
    Route::put('/questions/{question}', [QuestionController::class, 'update'])->name('questions.update');
    Route::delete('/questions/{question}', [QuestionController::class, 'destroy'])->name('questions.destroy');
    Route::post('/questions/bulk', [QuestionController::class, 'bulk'])->name('questions.bulk');
    
    // BC-only: Hide province CRUD routes, show BC info only
    Route::get('/province-info', fn () => Inertia::render('admin/ProvinceInfo'))->name('province.info');

    // Keep quiz program routes but for BC only
    Route::get('/quiz-program', [ProvinceQuizProgramController::class, 'index'])->name('quiz-program.index');
    Route::get('/quiz-program/questions', [ProvinceQuizQuestionsController::class, 'index'])->name('quiz-program.questions.index');
    Route::post('/quiz-program/reset-all', [ProvinceQuizProgramController::class, 'resetAll'])->name('quiz-program.reset-all');
    Route::post('/quiz-program/sync', fn (ProvinceQuizProgramController $c) => $c->sync(request(), Province::ensureBritishColumbia()))->name('quiz-program.sync');
    Route::post('/quiz-program/prune', fn (ProvinceQuizProgramController $c) => $c->prune(request(), Province::ensureBritishColumbia()))->name('quiz-program.prune');

    // Books management (BC only)
    Route::get('/books', [ProvinceBookController::class, 'index'])->name('books.index');
    Route::post('/books', [ProvinceBookController::class, 'store'])->name('books.store');
    Route::delete('/books/{provinceBook}', [ProvinceBookController::class, 'destroy'])->name('books.destroy');

    Route::get('/quizzes', [App\Http\Controllers\Admin\QuizController::class, 'index'])->name('quizzes.index');
    Route::post('/quizzes', [App\Http\Controllers\Admin\QuizController::class, 'store'])->name('quizzes.store');
    Route::delete('/quizzes/{course}', [App\Http\Controllers\Admin\QuizController::class, 'destroy'])->name('quizzes.destroy');

    Route::get('/users/premium', [UserController::class, 'premium'])->name('users.premium');
    Route::get('/users/management', [UserController::class, 'management'])->name('users.management');
    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::patch('/users/{user}/subscription', [UserController::class, 'updateSubscription'])->name('users.subscription');
    Route::post('/users/{user}/send-reset', [UserController::class, 'sendReset'])->name('users.sendReset');
    Route::post('/users/{user}/block', [AdminSubscriptionController::class, 'block'])->name('users.block');
    Route::post('/users/{user}/unblock', [AdminSubscriptionController::class, 'unblock'])->name('users.unblock');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

    // Subscription management routes
    Route::get('/subscriptions', [AdminSubscriptionController::class, 'index'])->name('subscriptions.index');
    Route::get('/subscriptions/{subscription}', [AdminSubscriptionController::class, 'show'])->name('subscriptions.show');
    Route::post('/subscriptions/{subscription}/cancel', [AdminSubscriptionController::class, 'cancel'])->name('subscriptions.cancel');
    Route::post('/subscriptions/{subscription}/mark-disputed', [AdminSubscriptionController::class, 'markDisputed'])->name('subscriptions.mark-disputed');
    Route::post('/subscriptions/{subscription}/resolve-dispute', [AdminSubscriptionController::class, 'resolveDispute'])->name('subscriptions.resolve-dispute');

    Route::get('/revenue', [RevenueController::class, 'index'])->name('revenue.index');

    Route::get('/packages', [SubscriptionPlanController::class, 'index'])->name('packages.index');
    Route::post('/packages', [SubscriptionPlanController::class, 'store'])->name('packages.store');
    Route::patch('/packages/{subscriptionPlan}', [SubscriptionPlanController::class, 'update'])->name('packages.update');
    Route::delete('/packages/{subscriptionPlan}', [SubscriptionPlanController::class, 'destroy'])->name('packages.destroy');

    Route::get('/settings', function () {
        return Inertia::render('admin/settings');
    })->name('settings.index');
});

require __DIR__.'/settings.php';
