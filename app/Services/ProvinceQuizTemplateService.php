<?php

namespace App\Services;

use App\Models\Course;
use App\Models\Province;
use App\Models\Quiz;
use Database\Seeders\QuizQuestionsSeeder;
use Illuminate\Support\Facades\DB;

class ProvinceQuizTemplateService
{
    /**
     * Get template definitions for British Columbia driver practice quizzes.
     * 
     * @return array<string, array{title: string, access_level: string, category: string}>
     */
    public static function templateDefinitions(string $provinceName = 'British Columbia'): array
    {
        return [
            'free_1' => ['title' => 'BC Rules Practice - Free 1', 'access_level' => 'free', 'category' => 'rules'],
            'free_2' => ['title' => 'BC Rules Practice - Free 2', 'access_level' => 'free', 'category' => 'rules'],
            'free_3' => ['title' => 'BC Signs Practice - Free 1', 'access_level' => 'free', 'category' => 'signs'],
            'premium_1' => ['title' => 'BC Rules Practice - Premium 1', 'access_level' => 'premium', 'category' => 'rules'],
            'premium_2' => ['title' => 'BC Rules Practice - Premium 2', 'access_level' => 'premium', 'category' => 'rules'],
            'premium_3' => ['title' => 'BC Rules Practice - Premium 3', 'access_level' => 'premium', 'category' => 'rules'],
            'premium_4' => ['title' => 'BC Rules Practice - Premium 4', 'access_level' => 'premium', 'category' => 'rules'],
            'premium_5' => ['title' => 'BC Rules Practice - Premium 5', 'access_level' => 'premium', 'category' => 'rules'],
            'premium_6' => ['title' => 'BC Rules Practice - Premium 6', 'access_level' => 'premium', 'category' => 'rules'],
            'premium_7' => ['title' => 'BC Rules Practice - Premium 7', 'access_level' => 'premium', 'category' => 'rules'],
            'premium_8' => ['title' => 'BC Rules Practice - Premium 8', 'access_level' => 'premium', 'category' => 'rules'],
            'premium_9' => ['title' => 'BC Signs Practice - Premium 1', 'access_level' => 'premium', 'category' => 'signs'],
            'premium_10' => ['title' => 'BC Signs Practice - Premium 2', 'access_level' => 'premium', 'category' => 'signs'],
            'premium_11' => ['title' => 'BC Signs Practice - Premium 3', 'access_level' => 'premium', 'category' => 'signs'],
        ];
    }

    public static function templateCategory(?string $templateKey): ?string
    {
        if (! $templateKey) {
            return null;
        }

        return self::templateDefinitions()[$templateKey]['category'] ?? null;
    }

    /**
     * Ensure BC course exists or create it.
     */
    public function ensureCourse(Province $province = null): Course
    {
        $province ??= Province::ensureBritishColumbia();
        
        $existing = Course::where('province_id', $province->id)->first();
        if ($existing) {
            return $existing;
        }

        return Course::create([
            'province_id' => $province->id,
            'title' => 'British Columbia Driver Practice',
            'description' => 'Official British Columbia driver practice quizzes.',
            'is_free' => true,
        ]);
    }

    /**
     * Ensure all BC quiz data and questions are seeded.
     */
    public function ensureProvinceQuizData(Province $province = null): Course
    {
        $province ??= Province::ensureBritishColumbia();
        $course = $this->ensureCourse($province);
        $expectedQuizCount = count(self::templateDefinitions());

        if (Quiz::where('course_id', $course->id)->count() < $expectedQuizCount) {
            $this->syncQuizzesForProvince($province);
            $course = $course->fresh();
        }

        $missingQuestionPool = Quiz::where('course_id', $course->id)
            ->get()
            ->contains(function (Quiz $quiz) {
                return $this->needsQuestionPool($quiz);
            });

        if ($missingQuestionPool) {
            app(QuizQuestionsSeeder::class)->run();
        }

        return $course;
    }

    public function ensureQuizQuestionPool(Quiz $quiz): void
    {
        if ($this->needsQuestionPool($quiz)) {
            app(QuizQuestionsSeeder::class)->run();
        }
    }

    private function needsQuestionPool(Quiz $quiz): bool
    {
        $targetCategory = self::templateCategory($quiz->template_key);

        if (! $targetCategory) {
            return $quiz->questions()->count() < 20;
        }

        return $quiz->questions()->where('category', $targetCategory)->count() < 20
            || $quiz->questions()->where('category', '!=', $targetCategory)->exists();
    }

    /**
     * Sync 15 template quizzes for British Columbia (creates missing, updates titles).
     */
    public function syncQuizzesForProvince(Province $province = null): int
    {
        $province ??= Province::ensureBritishColumbia();
        $course = $this->ensureCourse($province);
        $defs = self::templateDefinitions();
        $count = 0;

        foreach ($defs as $key => $meta) {
            Quiz::updateOrCreate(
                [
                    'course_id' => $course->id,
                    'template_key' => $key,
                ],
                [
                    'title' => $meta['title'],
                    'access_level' => $meta['access_level'],
                    'time_limit' => 6,
                    'passing_score' => 80,
                    'duration_seconds' => 360,
                    'question_target' => 20,
                ]
            );
            $count++;
        }

        return $count;
    }

    /**
     * Remove quizzes that are not part of the 15-slot template for BC.
     */
    public function pruneNonTemplateQuizzes(Province $province = null): int
    {
        $province ??= Province::ensureBritishColumbia();
        $course = Course::where('province_id', $province->id)->first();
        if (! $course) {
            return 0;
        }

        $allowed = array_keys(self::templateDefinitions());

        return Quiz::where('course_id', $course->id)
            ->where(function ($q) use ($allowed) {
                $q->whereNull('template_key')
                    ->orWhereNotIn('template_key', $allowed);
            })
            ->delete();
    }

    /**
     * Sync BC quizzes only (no longer syncs all provinces).
     */
    public function syncAllProvinces(): void
    {
        $this->syncQuizzesForProvince(Province::ensureBritishColumbia());
    }

    /**
     * Delete all quiz attempts, questions, quizzes, and courses. Then recreate BC quizzes.
     */
    public function resetAllQuizDataAndReseedTemplates(): void
    {
        DB::transaction(function () {
            DB::table('attempts')->delete();
            DB::table('questions')->delete();
            DB::table('quizzes')->delete();
            DB::table('courses')->delete();
        });

        $this->syncAllProvinces();
    }
}
