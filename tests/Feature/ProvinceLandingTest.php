<?php

use App\Models\Province;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('non premium users see locked premium quizzes on province pages', function () {
    Province::factory()->create([
        'code' => 'ON',
        'name' => 'Ontario',
        'slug' => 'ontario',
    ]);

    $user = User::factory()->create([
        'is_subscribed' => false,
        'subscription_ends_at' => null,
    ]);

    $response = $this->actingAs($user)->get(route('province.show', 'ontario'));

    $response
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ProvinceLanding')
            ->where('isPremiumUser', false)
            ->has('premiumQuizzes', 8)
            ->where('premiumQuizzes.0.title', 'Premium Practice Quiz 1')
            ->where('premiumQuizzes.0.locked', true)
        );
});
