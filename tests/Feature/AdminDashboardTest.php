<?php

use App\Models\Course;
use App\Models\Payment;
use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('admins can visit the admin dashboard with summary data', function () {
    $user = User::factory()->create(['role' => 'admin']);
    $province = Province::create([
        'code' => 'ON',
        'name' => 'Ontario',
        'slug' => 'ontario',
    ]);
    $course = Course::create([
        'province_id' => $province->id,
        'title' => 'Ontario G1',
        'description' => 'Practice course',
        'is_free' => false,
    ]);
    $quiz = Quiz::create([
        'course_id' => $course->id,
        'title' => 'Ontario Quiz 1',
        'access_level' => 'premium',
    ]);
    Question::create([
        'course_id' => $course->id,
        'quiz_id' => $quiz->id,
        'question' => 'What does a red light mean?',
        'option_a' => 'Go',
        'option_b' => 'Stop',
        'option_c' => 'Turn',
        'option_d' => 'Yield',
        'correct_option' => 'B',
        'category' => 'rules',
        'time_seconds' => 20,
    ]);

    User::factory()->create([
        'is_subscribed' => true,
        'subscription_tier' => 'lifetime',
        'billing_period' => 'yearly',
    ]);

    Payment::create([
        'user_id' => $user->id,
        'province_id' => $province->id,
        'amount' => 79,
        'currency' => 'CAD',
        'plan_name' => 'Lifetime Unlimited',
        'billing_period' => 'yearly',
        'contact_email' => $user->email,
    ]);

    $this->actingAs($user)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('stats.totalUsers', 2)
            ->where('stats.provinceCount', 1)
            ->where('stats.courseCount', 1)
            ->where('stats.quizCount', 1)
            ->where('stats.questionCount', 1)
            ->where('stats.totalRevenue', 79.0)
            ->has('subscriptionBreakdown', 3)
            ->has('provinceBreakdown', 1)
            ->has('recentUsers')
            ->has('recentPayments', 1),
        );
});

test('students cannot visit the admin dashboard', function () {
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($student)
        ->get(route('admin.dashboard'))
        ->assertForbidden();
});
