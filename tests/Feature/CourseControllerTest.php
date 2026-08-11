<?php

use App\Models\Course;
use App\Models\Province;
use App\Models\Quiz;
use Inertia\Testing\AssertableInertia as Assert;

test('courses page exposes the selected province and available provinces for province-specific listings', function () {
    $province = Province::factory()->create([
        'code' => 'ON',
        'name' => 'Ontario',
        'slug' => 'ontario',
    ]);

    $course = Course::factory()->create([
        'province_id' => $province->id,
        'title' => 'Ontario Basics',
    ]);

    Quiz::factory()->create([
        'course_id' => $course->id,
        'title' => 'Ontario Free Quiz',
        'access_level' => 'free',
    ]);

    Quiz::factory()->create([
        'course_id' => $course->id,
        'title' => 'Ontario Premium Quiz',
        'access_level' => 'premium',
    ]);

    $response = $this->get('/courses?province=ontario');

    $response
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Courses')
            ->where('selectedProvince.slug', 'ontario')
            ->where('selectedProvince.name', 'Ontario')
            ->has('availableProvinces', 1)
            ->where('availableProvinces.0.slug', 'ontario')
        );
});
