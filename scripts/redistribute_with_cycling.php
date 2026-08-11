<?php

declare(strict_types=1);

use App\Models\Province;
use App\Models\Course;
use App\Models\Quiz;
use App\Models\Question;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

/**
 * Redistribute questions with cycling through available questions
 * Ensures all provinces get all template quizzes filled with 20 questions each
 */

$quizSequence = [
    'free_1' => 'rules',
    'free_2' => 'rules',
    'free_3' => 'signs',
    'premium_1' => 'rules',
    'premium_2' => 'rules',
    'premium_3' => 'rules',
    'premium_4' => 'rules',
    'premium_5' => 'rules',
    'premium_6' => 'rules',
    'premium_7' => 'rules',
    'premium_8' => 'rules',
    'premium_9' => 'signs',
    'premium_10' => 'signs',
    'premium_11' => 'signs',
];

// Get all available signs and rules from Ontario (as master pool)
$ontario = Province::where('slug', 'ontario')->first();
$ontarioCourses = Course::where('province_id', $ontario->id)->get();
$ontarioCourseIds = $ontarioCourses->pluck('id');

$masterSigns = Question::whereIn('course_id', $ontarioCourseIds)
    ->where('category', 'signs')
    ->orderBy('id')
    ->get()
    ->toArray();

$masterRules = Question::whereIn('course_id', $ontarioCourseIds)
    ->where('category', 'rules')
    ->orderBy('id')
    ->get()
    ->toArray();

echo "Master pool: " . count($masterSigns) . " signs, " . count($masterRules) . " rules\n\n";

if (count($masterSigns) === 0 || count($masterRules) === 0) {
    echo "ERROR: Master question pool is empty!\n";
    exit(1);
}

$summary = [];

DB::transaction(function () use ($quizSequence, $masterSigns, $masterRules, &$summary): void {
    $provinces = Province::all();

    foreach ($provinces as $province) {
        $courses = Course::where('province_id', $province->id)->get();

        foreach ($courses as $course) {
            // Clear existing questions
            Question::where('course_id', $course->id)->delete();

            $signIndex = 0;
            $ruleIndex = 0;

            $quizzes = Quiz::where('course_id', $course->id)
                ->orderBy('id')
                ->get();

            foreach ($quizzes as $quiz) {
                $targetCategory = $quizSequence[$quiz->template_key] ?? null;

                if (! $targetCategory) {
                    continue;
                }

                $questionsToAdd = [];

                if ($targetCategory === 'signs') {
                    for ($i = 0; $i < 20; $i++) {
                        $source = $masterSigns[$signIndex % count($masterSigns)];
                        $questionsToAdd[] = [
                            'quiz_id' => $quiz->id,
                            'course_id' => $course->id,
                            'question' => $source['question'],
                            'image' => $source['image'],
                            'option_a' => $source['option_a'],
                            'option_b' => $source['option_b'],
                            'option_c' => $source['option_c'],
                            'option_d' => $source['option_d'],
                            'correct_option' => $source['correct_option'],
                            'category' => 'signs',
                            'time_seconds' => 20,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ];
                        $signIndex++;
                    }
                } else {
                    for ($i = 0; $i < 20; $i++) {
                        $source = $masterRules[$ruleIndex % count($masterRules)];
                        $questionsToAdd[] = [
                            'quiz_id' => $quiz->id,
                            'course_id' => $course->id,
                            'question' => $source['question'],
                            'image' => $source['image'],
                            'option_a' => $source['option_a'],
                            'option_b' => $source['option_b'],
                            'option_c' => $source['option_c'],
                            'option_d' => $source['option_d'],
                            'correct_option' => $source['correct_option'],
                            'category' => 'rules',
                            'time_seconds' => 20,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ];
                        $ruleIndex++;
                    }
                }

                if (! empty($questionsToAdd)) {
                    Question::insert($questionsToAdd);
                }

                $summary[] = [
                    'province' => $province->name,
                    'template_key' => $quiz->template_key,
                    'category' => $targetCategory,
                    'questions_added' => count($questionsToAdd),
                ];
            }
        }
    }
});

echo "\n=== COMPLETE REDISTRIBUTION WITH CYCLING ===\n";
echo "Total entries processed: " . count($summary) . "\n";
echo "Expected quiz-fills depend on the active template count.\n\n";

// Group by province
$byProvince = array_reduce($summary, function ($carry, $item) {
    if (! isset($carry[$item['province']])) {
        $carry[$item['province']] = [];
    }
    $carry[$item['province']][] = $item;
    return $carry;
}, []);

foreach ($byProvince as $province => $entries) {
    echo "{$province}: " . count($entries) . " quizzes filled\n";
}
