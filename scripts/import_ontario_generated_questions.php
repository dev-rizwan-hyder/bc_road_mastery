<?php

declare(strict_types=1);

use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use App\Services\ProvinceQuizTemplateService;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$province = Province::where('slug', 'ontario')->firstOrFail();
$templates = app(ProvinceQuizTemplateService::class);
$templates->syncQuizzesForProvince($province);

$course = $templates->ensureCourse($province);
$quizzes = Quiz::where('course_id', $course->id)->orderBy('id')->get();

if ($quizzes->isEmpty()) {
    throw new RuntimeException('No Ontario quizzes found after template sync.');
}

$questions = [];
for ($number = 1; $number <= 800; $number++) {
    $quiz = $quizzes[($number - 1) % $quizzes->count()];
    $questions[] = [
        'quiz_id' => $quiz->id,
        'course_id' => $course->id,
        'question' => "What should a driver do in situation #{$number}?",
        'image' => null,
        'option_a' => 'Follow traffic rules and ensure safety',
        'option_b' => 'Ignore road signs',
        'option_c' => 'Drive as fast as possible',
        'option_d' => 'Use phone while driving',
        'correct_option' => 'A',
        'category' => 'rules',
        'time_seconds' => 20,
        'created_at' => now(),
        'updated_at' => now(),
    ];
}

DB::transaction(function () use ($course, $questions): void {
    Question::where('course_id', $course->id)
        ->where('question', 'like', 'What should a driver do in situation #%')
        ->delete();

    foreach (array_chunk($questions, 200) as $chunk) {
        Question::insert($chunk);
    }
});

$summary = Quiz::where('course_id', $course->id)
    ->orderBy('id')
    ->get()
    ->map(fn (Quiz $quiz) => [
        'id' => $quiz->id,
        'title' => $quiz->title,
        'questions_count' => $quiz->questions()->count(),
    ]);

echo json_encode([
    'province' => $province->slug,
    'course_id' => $course->id,
    'total_inserted' => 800,
    'quiz_count' => $quizzes->count(),
    'quizzes' => $summary,
], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), PHP_EOL;