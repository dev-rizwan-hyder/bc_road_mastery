<?php

use App\Models\Attempt;
use App\Models\Course;
use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create(['role' => 'student']);
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('student.role', 'student')
            ->where('stats.total_attempts', 0)
            ->where('stats.free_quizzes_remaining', -1)
            ->missing('stats.users')
            ->missing('stats.questions'),
        );
});

test('admins are redirected from the student dashboard to the admin dashboard', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertRedirect(route('admin.dashboard'));
});

test('premium students can download quiz and result sheets from recent attempts', function () {
    $user = User::factory()->create([
        'role' => 'student',
        'is_subscribed' => true,
        'subscription_ends_at' => now()->addDays(30),
    ]);
    $province = Province::factory()->create();
    $course = Course::factory()->create(['province_id' => $province->id]);
    $quiz = Quiz::factory()->create([
        'course_id' => $course->id,
        'access_level' => 'premium',
    ]);
    $questions = collect();

    for ($i = 0; $i < 20; $i++) {
        $questions->push(Question::factory()->create([
            'quiz_id' => $quiz->id,
            'course_id' => $course->id,
            'category' => $i < 10 ? 'rules' : 'signs',
            'correct_option' => 'A',
        ]));
    }

    $attempt = Attempt::create([
        'user_id' => $user->id,
        'quiz_id' => $quiz->id,
        'score' => 100,
        'passed' => true,
        'correct_count' => 20,
        'detail_json' => $questions
            ->map(fn (Question $question) => [
                'question_id' => $question->id,
                'correct' => true,
                'chosen' => 'A',
                'correct_option' => 'A',
            ])
            ->all(),
    ]);
    $questionQuery = $questions->pluck('id')->implode(',');

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('recentAttempts.0.id', $attempt->id)
            ->where('recentAttempts.0.quiz_download_url', route('quiz.download', [
                'quiz' => $quiz,
                'questions' => $questionQuery,
            ]))
            ->where('recentAttempts.0.result_sheet_url', route('quiz.results.download', $attempt)),
        );
});

test('premium students can download their attempt result sheet as a pdf', function () {
    $user = User::factory()->create([
        'role' => 'student',
        'is_subscribed' => true,
        'subscription_ends_at' => now()->addDays(30),
    ]);
    $province = Province::factory()->create();
    $course = Course::factory()->create(['province_id' => $province->id]);
    $quiz = Quiz::factory()->create([
        'course_id' => $course->id,
        'access_level' => 'premium',
    ]);
    $question = Question::factory()->create([
        'quiz_id' => $quiz->id,
        'course_id' => $course->id,
        'question' => 'What should you do at a stop sign?',
        'option_a' => 'Stop fully',
        'option_b' => 'Slow down only',
        'correct_option' => 'A',
        'category' => 'rules',
        'explanation' => 'A complete stop is required.',
    ]);
    $attempt = Attempt::create([
        'user_id' => $user->id,
        'quiz_id' => $quiz->id,
        'score' => 100,
        'passed' => true,
        'correct_count' => 1,
        'detail_json' => [[
            'question_id' => $question->id,
            'correct' => true,
            'chosen' => 'A',
            'correct_option' => 'A',
        ]],
    ]);

    $response = $this->actingAs($user)
        ->get(route('quiz.results.download', $attempt));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
    expect($response->getContent())
        ->toStartWith('%PDF-1.4')
        ->toContain('Quiz Result Sheet')
        ->toContain('Your answer')
        ->toContain('Correct answer');
});
