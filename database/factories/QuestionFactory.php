<?php

namespace Database\Factories;

use App\Models\Question;
use App\Models\Quiz;
use App\Models\Course;
use Illuminate\Database\Eloquent\Factories\Factory;

class QuestionFactory extends Factory
{
    protected $model = Question::class;

    public function definition(): array
    {
        return [
            'quiz_id' => Quiz::factory(),
            'course_id' => Course::factory(),
            'question' => $this->faker->sentence(),
            'option_a' => $this->faker->word(),
            'option_b' => $this->faker->word(),
            'option_c' => $this->faker->word(),
            'option_d' => $this->faker->word(),
            'correct_option' => $this->faker->randomElement(['A', 'B', 'C', 'D']),
            'category' => $this->faker->randomElement(['rules', 'signs']),
            'time_seconds' => 20,
            'explanation' => $this->faker->paragraph(),
        ];
    }
}
