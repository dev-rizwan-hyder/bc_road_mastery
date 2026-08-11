<?php
require 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$provinces = \App\Models\Province::all();
foreach ($provinces as $p) {
  $course = \App\Models\Course::where('province_id', $p->id)->first();
  if ($course) {
    $count = \App\Models\Quiz::where('course_id', $course->id)->count();
    echo "{$p->name}: {$count} quizzes\n";
  } else {
    echo "{$p->name}: NO COURSE\n";
  }
}
