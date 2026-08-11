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
 * Redistribute questions so:
 * - Free quizzes: 2 rules, 1 signs
 * - Premium quizzes: 8 rules, 4 signs
 * Apply to ALL provinces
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

$summary = [];

DB::transaction(function () use ($quizSequence, &$summary): void {
    $provinces = Province::all();

    foreach ($provinces as $province) {
        $courses = Course::where('province_id', $province->id)->get();

        foreach ($courses as $course) {
            // Collect all signs and rules questions
            $allSigns = Question::where('course_id', $course->id)
                ->where('category', 'signs')
                ->orderBy('id')
                ->get();

            $allRules = Question::where('course_id', $course->id)
                ->where('category', 'rules')
                ->orderBy('id')
                ->get();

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

                // Clear existing questions for this quiz
                Question::where('quiz_id', $quiz->id)->delete();

                // Add 20 questions of the target category
                $questionsToAdd = [];

                if ($targetCategory === 'signs') {
                    for ($i = 0; $i < 20 && $signIndex < $allSigns->count(); $i++) {
                        $question = $allSigns[$signIndex];
                        $questionsToAdd[] = [
                            'quiz_id' => $quiz->id,
                            'course_id' => $course->id,
                            'question' => $question->question,
                            'image' => $question->image,
                            'option_a' => $question->option_a,
                            'option_b' => $question->option_b,
                            'option_c' => $question->option_c,
                            'option_d' => $question->option_d,
                            'correct_option' => $question->correct_option,
                            'category' => 'signs',
                            'time_seconds' => 20,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ];
                        $signIndex++;
                    }
                } else {
                    for ($i = 0; $i < 20 && $ruleIndex < $allRules->count(); $i++) {
                        $question = $allRules[$ruleIndex];
                        $questionsToAdd[] = [
                            'quiz_id' => $quiz->id,
                            'course_id' => $course->id,
                            'question' => $question->question,
                            'image' => $question->image,
                            'option_a' => $question->option_a,
                            'option_b' => $question->option_b,
                            'option_c' => $question->option_c,
                            'option_d' => $question->option_d,
                            'correct_option' => $question->correct_option,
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

                $count = count($questionsToAdd);
                $summary[] = [
                    'province' => $province->name,
                    'quiz' => $quiz->title,
                    'template_key' => $quiz->template_key,
                    'category' => $targetCategory,
                    'questions_added' => $count,
                ];
            }
        }
    }
});

echo "\n=== REDISTRIBUTION COMPLETE ===\n\n";
echo json_encode($summary, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), PHP_EOL;
