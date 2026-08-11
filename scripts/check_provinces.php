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

// List all provinces
$provinces = Province::all();
echo "=== PROVINCES ===\n";
foreach ($provinces as $province) {
    echo "ID: {$province->id}, Name: {$province->name}, Slug: {$province->slug}\n";
}

// Check Ontario data
echo "\n=== ONTARIO DATA ===\n";
$ontario = Province::where('slug', 'ontario')->first();
if ($ontario) {
    $courses = Course::where('province_id', $ontario->id)->get();
    echo "Ontario Courses: " . count($courses) . "\n";
    foreach ($courses as $course) {
        echo "  - {$course->title}\n";
        $quizzes = Quiz::where('course_id', $course->id)->get();
        echo "    Quizzes: " . count($quizzes) . "\n";
        foreach ($quizzes as $quiz) {
            $questions = Question::where('quiz_id', $quiz->id)->count();
            echo "      - {$quiz->title} ({$questions} questions)\n";
        }
    }
}

echo "\n=== QUESTION COUNT BY PROVINCE (via Course) ===\n";
foreach ($provinces as $p) {
    $courseIds = Course::where('province_id', $p->id)->pluck('id');
    $count = Question::whereIn('course_id', $courseIds)->count();
    echo "{$p->name}: {$count} questions\n";
}
