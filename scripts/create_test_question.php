<?php
// scripts/create_test_question.php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Storage;
use App\Models\Question;
use App\Models\Course;

// ensure public disk is linked to storage/app/public — assume already configured
$base64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=';
$path = 'questions/test_upload_' . time() . '.png';
Storage::disk('public')->put($path, base64_decode($base64));

$course = Course::first();
if (! $course) {
    echo "No course found. Create a course first.\n";
    exit(1);
}

$q = Question::create([
    'course_id' => $course->id,
    'question' => 'Tinker upload test ' . time(),
    'option_a' => 'A',
    'option_b' => 'B',
    'option_c' => 'C',
    'option_d' => 'D',
    'correct_option' => 'A',
    'category' => 'rules',
    'time_seconds' => 20,
    'image' => $path,
]);

echo "CREATED_ID=" . $q->id . "\n";
