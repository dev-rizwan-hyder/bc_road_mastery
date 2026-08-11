<?php

declare(strict_types=1);

use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$quiz = Quiz::where('template_key', 'free_3')
    ->where('title', 'Ontario Practice - Free 2')
    ->firstOrFail();

$questions = Question::where('quiz_id', $quiz->id)
    ->orderBy('id')
    ->skip(4)
    ->take(6)
    ->get();

$updated = [];
$missing = [];

DB::transaction(function () use ($questions, &$updated, &$missing): void {
    foreach ($questions as $question) {
        if ($question->image) {
            continue;
        }

        $source = Question::query()
            ->where('question', $question->question)
            ->whereNotNull('image')
            ->where('image', '!=', '')
            ->orderBy('id')
            ->first();

        if (! $source) {
            $missing[] = [
                'id' => $question->id,
                'question' => $question->question,
            ];

            continue;
        }

        $question->update(['image' => $source->image]);

        $updated[] = [
            'id' => $question->id,
            'question' => $question->question,
            'image' => $source->image,
            'source_question_id' => $source->id,
        ];
    }
});

echo json_encode([
    'quiz_id' => $quiz->id,
    'quiz_title' => $quiz->title,
    'updated' => $updated,
    'missing' => $missing,
], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), PHP_EOL;
