<?php

declare(strict_types=1);

use App\Models\Province;
use App\Models\Quiz;
use App\Models\Question;
use App\Models\Course;
use Illuminate\Contracts\Console\Kernel;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

// Check categories in Ontario
$ontario = Province::where('slug', 'ontario')->first();
$ontarioCourseIds = Course::where('province_id', $ontario->id)->pluck('id');

$categories = Question::whereIn('course_id', $ontarioCourseIds)
    ->select('category')
    ->distinct()
    ->get();

echo "=== ONTARIO QUESTION CATEGORIES ===\n";
foreach ($categories as $cat) {
    $count = Question::whereIn('course_id', $ontarioCourseIds)
        ->where('category', $cat->category)
        ->count();
    echo "{$cat->category}: {$count} questions\n";
}

// Check for signs and signals quizzes
echo "\n=== ONTARIO QUIZZES ===\n";
$quizzes = Quiz::whereIn('course_id', $ontarioCourseIds)->get();
foreach ($quizzes as $quiz) {
    $count = Question::where('quiz_id', $quiz->id)->count();
    echo "{$quiz->title} ({$count} questions)\n";
}
