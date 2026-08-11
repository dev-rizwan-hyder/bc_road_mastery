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
 * Reorganize quizzes so:
 * - Free quizzes: 2 rules, 1 signs
 * - Premium quizzes: 8 rules, 4 signs
 * Apply to all provinces
 */

$templateKeyToCategory = [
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

DB::transaction(function () use ($templateKeyToCategory, &$summary): void {
    $provinces = Province::all();

    foreach ($provinces as $province) {
        $courses = Course::where('province_id', $province->id)->get();

        foreach ($courses as $course) {
            $quizzes = Quiz::where('course_id', $course->id)->orderBy('id')->get();

            foreach ($quizzes as $quiz) {
                $targetCategory = $templateKeyToCategory[$quiz->template_key] ?? null;
                
                if (! $targetCategory) {
                    continue;
                }

                // Get questions that don't match the target category
                $toDelete = Question::where('quiz_id', $quiz->id)
                    ->where('category', '!=', $targetCategory)
                    ->get();

                // Delete non-matching questions
                foreach ($toDelete as $q) {
                    $q->delete();
                }

                // Count remaining
                $remaining = Question::where('quiz_id', $quiz->id)->count();

                $summary[] = [
                    'province' => $province->name,
                    'quiz' => $quiz->title,
                    'template_key' => $quiz->template_key,
                    'category' => $targetCategory,
                    'deleted' => $toDelete->count(),
                    'remaining' => $remaining,
                ];
            }
        }
    }
});

echo "\n=== REORGANIZATION COMPLETE ===\n\n";
foreach ($summary as $item) {
    echo "{$item['province']} > {$item['quiz']} ({$item['template_key']})\n";
    echo "  Category: {$item['category']} | Deleted: {$item['deleted']} | Remaining: {$item['remaining']}\n";
}

echo "\n" . json_encode($summary, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), PHP_EOL;
