<?php

declare(strict_types=1);

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$course = App\Models\Course::whereHas('province', function($q) {
    $q->where('slug', 'ontario');
})->first();

if (!$course) {
    die("No course");
}

$signsCount = App\Models\Question::where('course_id', $course->id)->where('category', 'signs')->count();
$rulesCount = App\Models\Question::where('course_id', $course->id)->where('category', 'rules')->count();

echo "Ontario course ID: {$course->id}\n";
echo "Signs: $signsCount\n";
echo "Rules: $rulesCount\n";
