<?php

declare(strict_types=1);

use App\Models\Question;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

/**
 * Remove "[Ontario_G1]" prefix from all questions
 */

$questionsToUpdate = Question::where('question', 'LIKE', '%[Ontario_G1]%')->get();

echo "Found " . $questionsToUpdate->count() . " questions with [Ontario_G1] prefix.\n\n";

DB::transaction(function () use ($questionsToUpdate): void {
    foreach ($questionsToUpdate as $question) {
        $cleaned = str_replace('[Ontario_G1] ', '', $question->question);
        $cleaned = str_replace('[Ontario_G1]', '', $cleaned);
        $question->update(['question' => $cleaned]);
    }
});

echo "Successfully removed [Ontario_G1] prefix from all questions.\n";

// Verify
$remaining = Question::where('question', 'LIKE', '%[Ontario_G1]%')->count();
echo "Remaining questions with [Ontario_G1]: {$remaining}\n";
