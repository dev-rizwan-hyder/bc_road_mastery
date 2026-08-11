<?php

declare(strict_types=1);

use App\Models\Province;
use App\Models\Course;
use App\Models\Question;
use Illuminate\Contracts\Console\Kernel;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

// Check categories breakdown in all provinces
$provinces = Province::all();

echo "=== SIGNS AND RULES QUESTIONS BY PROVINCE ===\n\n";

foreach ($provinces as $province) {
    $courseIds = Course::where('province_id', $province->id)->pluck('id');
    
    $signCount = Question::whereIn('course_id', $courseIds)
        ->where('category', 'signs')
        ->count();
    
    $rulesCount = Question::whereIn('course_id', $courseIds)
        ->where('category', 'rules')
        ->count();
    
    $total = $signCount + $rulesCount;
    
    echo "{$province->name}:\n";
    echo "  - Signs: {$signCount}\n";
    echo "  - Rules: {$rulesCount}\n";
    echo "  - Total: {$total}\n\n";
}
