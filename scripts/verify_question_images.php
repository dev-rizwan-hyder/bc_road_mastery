<?php

declare(strict_types=1);

use App\Models\Question;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Http;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$baseUrl = null;

foreach (array_slice($argv, 1) as $argument) {
    if (str_starts_with($argument, '--base-url=')) {
        $baseUrl = rtrim(substr($argument, strlen('--base-url=')), '/');
    }
}

$storageLinkPath = public_path('storage');
$questionsPath = storage_path('app/public/questions');
$storageResolvedPath = realpath($storageLinkPath);
$storageTarget = is_link($storageLinkPath) ? readlink($storageLinkPath) : null;
$signQuestionsWithImages = Question::query()
    ->where('category', 'signs')
    ->whereNotNull('image')
    ->where('image', '!=', '')
    ->count();

$sampleQuestions = Question::query()
    ->where('category', 'signs')
    ->whereNotNull('image')
    ->where('image', '!=', '')
    ->orderBy('id')
    ->limit(3)
    ->get();

$imageFileCount = is_dir($questionsPath) ? count(array_diff(scandir($questionsPath) ?: [], ['.', '..'])) : 0;

echo "=== QUESTION IMAGE VERIFICATION ===\n\n";
echo 'APP_URL: '.config('app.url')."\n";
echo 'APP_PUBLIC_STORAGE_URL: '.config('filesystems.disks.public.url')."\n\n";

echo "Filesystem checks\n";
echo str_repeat('-', 40)."\n";
echo 'public/storage present: '.(file_exists($storageLinkPath) ? 'YES' : 'NO')."\n";
echo 'public/storage type: '.(is_link($storageLinkPath) ? 'symlink' : ($storageResolvedPath !== false ? 'directory/junction' : 'missing'))."\n";
if ($storageTarget !== null) {
    echo 'public/storage target: '.$storageTarget."\n";
} elseif ($storageResolvedPath !== false) {
    echo 'public/storage resolved path: '.$storageResolvedPath."\n";
}
echo 'storage/app/public/questions present: '.(is_dir($questionsPath) ? 'YES' : 'NO')."\n";
echo 'image files in questions/: '.$imageFileCount."\n\n";

echo "Database checks\n";
echo str_repeat('-', 40)."\n";
echo 'sign questions with image paths: '.$signQuestionsWithImages."\n\n";

echo "Sample generated URLs\n";
echo str_repeat('-', 40)."\n";

if ($sampleQuestions->isEmpty()) {
    echo "No sign questions with images were found.\n";
} else {
    foreach ($sampleQuestions as $question) {
        $generatedUrl = $question->imageUrl();
        $status = is_string($generatedUrl) && str_starts_with($generatedUrl, '/storage/') ? 'OK' : 'CHECK';
        echo "#{$question->id} {$status} {$generatedUrl}\n";
    }
}

if ($baseUrl !== null && $sampleQuestions->isNotEmpty()) {
    echo "\nHTTP checks using {$baseUrl}\n";
    echo str_repeat('-', 40)."\n";

    foreach ($sampleQuestions as $question) {
        $generatedUrl = $question->imageUrl();

        if (! is_string($generatedUrl) || ! str_starts_with($generatedUrl, '/')) {
            echo "#{$question->id} SKIP invalid generated URL\n";
            continue;
        }

        $response = Http::timeout(10)->get($baseUrl.$generatedUrl);
        echo "#{$question->id} HTTP {$response->status()} {$baseUrl}{$generatedUrl}\n";
    }
}

echo "\nDone.\n";