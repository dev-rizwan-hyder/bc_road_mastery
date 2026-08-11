<?php

declare(strict_types=1);

use App\Models\Province;
use App\Models\Course;
use App\Models\Quiz;
use App\Models\Question;
use Illuminate\Contracts\Console\Kernel;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$templateKeyToLabel = [
    'free_1' => 'Free 1 (Rules)',
    'free_2' => 'Free 2 (Rules)',
    'free_3' => 'Free 3 (Signs)',
    'premium_1' => 'Premium 1 (Rules)',
    'premium_2' => 'Premium 2 (Rules)',
    'premium_3' => 'Premium 3 (Rules)',
    'premium_4' => 'Premium 4 (Rules)',
    'premium_5' => 'Premium 5 (Rules)',
    'premium_6' => 'Premium 6 (Rules)',
    'premium_7' => 'Premium 7 (Rules)',
    'premium_8' => 'Premium 8 (Rules)',
    'premium_9' => 'Premium 9 (Signs)',
    'premium_10' => 'Premium 10 (Signs)',
    'premium_11' => 'Premium 11 (Signs)',
];

echo "=== FINAL VERIFICATION: ALL PROVINCES & QUIZZES ===\n\n";

$provinces = Province::all();

foreach ($provinces as $province) {
    echo "PROVINCE: {$province->name}\n";
    echo str_repeat("=", 80) . "\n";

    $courses = Course::where('province_id', $province->id)->get();

    foreach ($courses as $course) {
        $quizzes = Quiz::where('course_id', $course->id)->orderBy('id')->get();

        foreach ($quizzes as $quiz) {
            $label = $templateKeyToLabel[$quiz->template_key] ?? $quiz->title;
            $totalQuestions = Question::where('quiz_id', $quiz->id)->count();
            $signsCount = Question::where('quiz_id', $quiz->id)->where('category', 'signs')->count();
            $rulesCount = Question::where('quiz_id', $quiz->id)->where('category', 'rules')->count();
            $withImages = Question::where('quiz_id', $quiz->id)
                ->where('category', 'signs')
                ->whereNotNull('image')
                ->where('image', '!=', '')
                ->count();

            echo "  {$label}: ";
            if ($totalQuestions === 0) {
                echo "⚠️  EMPTY\n";
            } else {
                $status = ($signsCount > 0 ? "✓ {$signsCount} signs" : "") . 
                         ($rulesCount > 0 ? ", ✓ {$rulesCount} rules" : "");
                echo "{$status}";
                if ($withImages > 0) {
                    echo " ({$withImages} with images)";
                }
                echo "\n";
            }
        }
    }
    echo "\n";
}

echo "=== SUMMARY ===\n";
$totalSignsWithImages = Question::where('category', 'signs')
    ->whereNotNull('image')
    ->where('image', '!=', '')
    ->count();
echo "Total sign questions with images: {$totalSignsWithImages}\n";
