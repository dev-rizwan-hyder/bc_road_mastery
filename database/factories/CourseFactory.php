<?php

namespace Database\Factories;

use App\Models\Course;
use App\Models\Province;
use Illuminate\Database\Eloquent\Factories\Factory;

class CourseFactory extends Factory
{
    protected $model = Course::class;

    public function definition(): array
    {
        return [
            'province_id' => Province::factory(),
            'title' => $this->faker->title(),
            'description' => $this->faker->sentence(),
        ];
    }
}
