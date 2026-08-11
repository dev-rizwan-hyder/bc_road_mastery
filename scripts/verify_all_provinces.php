<?php

declare(strict_types=1);

use App\Models\Province;
use App\Models\Course;
use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Contracts\Console\Kernel;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$provinces = Province::all();

echo "=== VERIFICATION: ALL PROVINCES ===\n\n";

foreach ($provinces as $province) {
    $courseIds = Course::where('province_id', $province->id)->pluck('id');
    $quizzes = Quiz::whereIn('course_id', $courseIds)->count();
    $rulesCount = Question::whereIn('course_id', $courseIds)->where('category', 'rules')->count();
    $signsCount = Question::whereIn('course_id', $courseIds)->where('category', 'signs')->count();
    $total = $rulesCount + $signsCount;

    echo "{$province->name}:\n";
    echo "  Quizzes: {$quizzes} | Rules: {$rulesCount} | Signs: {$signsCount} | Total: {$total}\n";
}

echo "\nDone.\n";
