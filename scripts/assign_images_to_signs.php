<?php

declare(strict_types=1);

use App\Models\Question;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

/**
 * Assign traffic sign images to all "signs" category questions across provinces
 */

// Get all available images from storage/app/public/questions/
$imageFiles = Storage::disk('public')->files('questions');

if (empty($imageFiles)) {
    echo "No image files found in storage/app/public/questions/\n";
    exit(1);
}

echo "Found " . count($imageFiles) . " image files.\n\n";

// Get all sign questions without images
$signQuestionsWithoutImages = Question::where('category', 'signs')
    ->whereNull('image')
    ->orderBy('id')
    ->get();

echo "Found " . $signQuestionsWithoutImages->count() . " sign questions without images.\n\n";

$imageIndex = 0;
$assigned = 0;
$total = $signQuestionsWithoutImages->count();

DB::transaction(function () use ($signQuestionsWithoutImages, $imageFiles, &$imageIndex, &$assigned): void {
    foreach ($signQuestionsWithoutImages as $question) {
        // Cycle through available images
        $imagePath = $imageFiles[$imageIndex % count($imageFiles)];
        
        $question->update(['image' => $imagePath]);
        $imageIndex++;
        $assigned++;
    }
});

echo "Assigned {$assigned} images to sign questions.\n";
echo "Image distribution: {$imageIndex} assignments made (cycling through " . count($imageFiles) . " images)\n\n";

// Verify
$signQuestionsWithImages = Question::where('category', 'signs')
    ->whereNotNull('image')
    ->where('image', '!=', '')
    ->count();

echo "Final verification: {$signQuestionsWithImages} sign questions now have images.\n";
