<?php

declare(strict_types=1);

use App\Models\Course;
use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

// Remaining provinces to sync
$targetCourseTitles = [
    'Newfoundland and Labrador' => 'Newfoundland and Labrador Knowledge Test',
    'Prince Edward Island' => 'Prince Edward Island Knowledge Test',
    'Yukon' => 'Yukon Knowledge Test',
    'Northwest Territories' => 'Northwest Territories Knowledge Test',
    'Nunavut' => 'Nunavut Knowledge Test',
];

$sourceProvince = Province::where('slug', 'ontario')->firstOrFail();

// Find the Ontario course that actually has quizzes
$sourceCourse = Course::where('province_id', $sourceProvince->id)
    ->has('quizzes')
    ->orderByDesc('id')
    ->firstOrFail();

$sourceQuizzes = Quiz::where('course_id', $sourceCourse->id)
    ->orderBy('id')
    ->get();

if ($sourceQuizzes->isEmpty()) {
    throw new RuntimeException('Ontario source quizzes were not found.');
}

$sourceQuestionsByQuiz = Question::where('course_id', $sourceCourse->id)
    ->orderBy('id')
    ->get()
    ->groupBy('quiz_id');

$summary = [];

DB::transaction(function () use ($targetCourseTitles, $sourceQuizzes, $sourceQuestionsByQuiz, &$summary): void {
    foreach ($targetCourseTitles as $provinceName => $courseTitle) {
        $province = Province::where('name', $provinceName)->first();
        if (! $province) {
            continue;
        }

        $provinceCourses = Course::where('province_id', $province->id)->orderBy('id')->get();

        $primaryCourse = $provinceCourses->first() ?: Course::create([
            'province_id' => $province->id,
            'title' => $courseTitle,
            'description' => "Official practice quizzes for {$province->name}.",
            'is_free' => true,
        ]);

        $allCourseIds = $provinceCourses->pluck('id')->push($primaryCourse->id)->unique()->values();

        Question::whereIn('course_id', $allCourseIds)->delete();
        Quiz::whereIn('course_id', $allCourseIds)->delete();

        Course::whereIn('id', $allCourseIds->filter(fn (int $id) => $id !== $primaryCourse->id)->all())->delete();

        $primaryCourse->update([
            'title' => $courseTitle,
            'description' => "Official practice quizzes for {$province->name}.",
            'is_free' => true,
        ]);

        $quizCount = 0;
        $questionCount = 0;

        foreach ($sourceQuizzes as $sourceQuiz) {
            $newQuiz = Quiz::create([
                'course_id' => $primaryCourse->id,
                'title' => str_replace('Ontario', $province->name, $sourceQuiz->title),
                'time_limit' => $sourceQuiz->time_limit,
                'access_level' => $sourceQuiz->access_level,
                'template_key' => $sourceQuiz->template_key,
                'passing_score' => $sourceQuiz->passing_score,
                'duration_seconds' => $sourceQuiz->duration_seconds,
                'question_target' => $sourceQuiz->question_target,
            ]);

            $rows = [];
            foreach ($sourceQuestionsByQuiz->get($sourceQuiz->id, collect()) as $question) {
                $rows[] = [
                    'quiz_id' => $newQuiz->id,
                    'course_id' => $primaryCourse->id,
                    'question' => $question->question,
                    'image' => $question->image,
                    'option_a' => $question->option_a,
                    'option_b' => $question->option_b,
                    'option_c' => $question->option_c,
                    'option_d' => $question->option_d,
                    'correct_option' => $question->correct_option,
                    'category' => $question->category,
                    'time_seconds' => $question->time_seconds,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }

            if ($rows !== []) {
                Question::insert($rows);
                $questionCount += count($rows);
            }

            $quizCount++;
        }

        $summary[] = [
            'province' => $province->name,
            'course' => $primaryCourse->title,
            'quizzes' => $quizCount,
            'questions' => $questionCount,
        ];
    }
});

echo json_encode($summary, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), PHP_EOL;
