<?php

declare(strict_types=1);

use App\Models\Course;
use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

/**
 * This script copies all Ontario signs and rules quiz questions to all other provinces
 */

// Get Ontario data
$ontario = Province::where('slug', 'ontario')->firstOrFail();

// Pick the latest Ontario course that actually has questions
$ontarioCourse = Course::where('province_id', $ontario->id)
    ->has('questions')
    ->orderByDesc('id')
    ->firstOrFail();

$ontarioQuizzes = Quiz::where('course_id', $ontarioCourse->id)
    ->orderBy('id')
    ->get();

if ($ontarioQuizzes->isEmpty()) {
    throw new RuntimeException('Ontario quizzes not found');
}

// Get all other provinces
$targetProvinces = Province::where('slug', '!=', 'ontario')->get();

$summary = [];

DB::transaction(function () use ($ontarioQuizzes, $ontarioCourse, $targetProvinces, &$summary): void {
    foreach ($targetProvinces as $province) {
        // Get or create course for this province
        $course = Course::updateOrCreate(
            ['province_id' => $province->id],
            [
                'title' => str_replace('Ontario', $province->name, $ontarioCourse->title),
                'description' => str_replace('Ontario', $province->name, $ontarioCourse->description),
                'status' => 'active',
                'is_free' => $ontarioCourse->is_free,
            ]
        );

        $provinceSummary = [
            'province' => $province->name,
            'course' => $course->title,
            'quizzes_total' => 0,
            'questions_total' => 0,
            'images_total' => 0,
            'quizzes' => [],
        ];

        // For each Ontario quiz, create a corresponding quiz in the target province
        foreach ($ontarioQuizzes as $ontarioQuiz) {
            $quizTitle = str_replace('Ontario', $province->name, $ontarioQuiz->title);
            
            // Use template_key if available, otherwise fallback to title
            $matchCriteria = ['course_id' => $course->id];
            if ($ontarioQuiz->template_key) {
                $matchCriteria['template_key'] = $ontarioQuiz->template_key;
            } else {
                $matchCriteria['title'] = $quizTitle;
            }

            $provinceQuiz = Quiz::updateOrCreate(
                $matchCriteria,
                [
                    'template_key' => $ontarioQuiz->template_key,
                    'title' => $quizTitle,
                    'description' => $ontarioQuiz->description,
                    'time_limit' => $ontarioQuiz->time_limit,
                    'passing_score' => $ontarioQuiz->passing_score,
                    'max_attempts' => $ontarioQuiz->max_attempts,
                    'status' => 'active',
                    'access_level' => $ontarioQuiz->access_level,
                    'duration_seconds' => $ontarioQuiz->duration_seconds,
                    'question_target' => $ontarioQuiz->question_target,
                ]
            );
            // Delete existing questions for this quiz to avoid duplicates
            Question::where('quiz_id', $provinceQuiz->id)->delete();

            // Get all questions from Ontario quiz
            $ontarioQuestions = Question::where('quiz_id', $ontarioQuiz->id)->get();

            $addedCount = 0;
            $imageCount = 0;
            $rows = [];

            foreach ($ontarioQuestions as $question) {
                $rows[] = [
                    'quiz_id' => $provinceQuiz->id,
                    'course_id' => $course->id,
                    'question' => $question->question,
                    'image' => $question->image,
                    'option_a' => $question->option_a,
                    'option_b' => $question->option_b,
                    'option_c' => $question->option_c,
                    'option_d' => $question->option_d,
                    'correct_option' => $question->correct_option,
                    'category' => $question->category,
                    'time_seconds' => $question->time_seconds,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
                if ($question->image) $imageCount++;
            }

            if ($rows !== []) {
                Question::insert($rows);
                $addedCount = count($rows);
            }

            $provinceSummary['quizzes_total']++;
            $provinceSummary['questions_total'] += $addedCount;
            $provinceSummary['images_total'] += $imageCount;
            $provinceSummary['quizzes'][] = [
                'title' => $quizTitle,
                'questions' => $addedCount,
                'images' => $imageCount,
            ];
        }

        // Sync orphaned questions (those attached to Ontario course but not a specific quiz)
        $orphanedQuestions = Question::where('course_id', $ontarioCourse->id)
            ->whereNull('quiz_id')
            ->get();

        if ($orphanedQuestions->isNotEmpty()) {
            // Clear existing orphaned questions in target
            Question::where('course_id', $course->id)->whereNull('quiz_id')->delete();
            
            $orphanRows = [];
            foreach ($orphanedQuestions as $question) {
                $orphanRows[] = [
                    'quiz_id' => null,
                    'course_id' => $course->id,
                    'question' => $question->question,
                    'image' => $question->image,
                    'option_a' => $question->option_a,
                    'option_b' => $question->option_b,
                    'option_c' => $question->option_c,
                    'option_d' => $question->option_d,
                    'correct_option' => $question->correct_option,
                    'category' => $question->category,
                    'time_seconds' => $question->time_seconds,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
            Question::insert($orphanRows);
            $provinceSummary['questions_total'] += count($orphanRows);
            $provinceSummary['images_total'] += collect($orphanRows)->whereNotNull('image')->count();
            $provinceSummary['quizzes'][] = [
                'title' => '[Course-Level Questions]',
                'questions' => count($orphanRows),
            ];
        }

        $summary[] = $provinceSummary;
    }
});

// Output summary
echo "\n=== COPY ONTARIO SIGNS & RULES QUESTIONS - SUMMARY ===\n\n";
foreach ($summary as $prov) {
    echo "Province: {$prov['province']}\n";
    echo "  Course: {$prov['course']}\n";
    echo "  Total Quizzes: {$prov['quizzes_total']}\n";
    echo "  Total Questions: {$prov['questions_total']}\n";
    echo "  Total Images: {$prov['images_total']}\n";
    echo "  Quizzes:\n";
    foreach ($prov['quizzes'] as $quiz) {
        echo "    - {$quiz['title']}: {$quiz['questions']} questions ({$quiz['images']} with images)\n";
    }
    echo "\n";
}

echo json_encode($summary, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), PHP_EOL;
