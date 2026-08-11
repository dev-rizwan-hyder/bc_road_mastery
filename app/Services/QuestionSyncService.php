<?php

namespace App\Services;

use App\Models\Course;
use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Support\Facades\DB;

class QuestionSyncService
{
    /**
     * Sync a question to all provinces.
     * Creates or updates corresponding questions in each province's quizzes.
     *
     * @param Question $sourceQuestion The question to sync
     * @param bool $createIfMissing Create questions in provinces that don't have it
     * @return array Summary of synced questions [province_name => question_id]
     */
    public function syncQuestionToAllProvinces(Question $sourceQuestion, bool $createIfMissing = true): array
    {
        $sourceQuiz = $sourceQuestion->quiz;
        if (!$sourceQuiz) {
            return [];
        }

        $sourceCourse = $sourceQuiz->course;
        if (!$sourceCourse) {
            return [];
        }

        $sourceProvince = $sourceCourse->province;
        if (!$sourceProvince) {
            return [];
        }

        $universalQuestionId = $sourceQuestion->universal_question_id ?? $sourceQuestion->id;
        $synced = [];

        // Get all provinces except source
        $allProvinces = Province::where('id', '!=', $sourceProvince->id)->get();

        DB::transaction(function () use ($sourceQuestion, $sourceQuiz, $sourceProvince, $universalQuestionId, $allProvinces, $createIfMissing, &$synced) {
            foreach ($allProvinces as $targetProvince) {
                // Find matching quiz in the target province.
                $targetQuizQuery = Quiz::query()->whereHas('course', function ($q) use ($targetProvince) {
                    $q->where('province_id', $targetProvince->id);
                });

                $targetQuizzes = collect();

                if ($sourceQuiz->template_key) {
                    $targetQuizzes = (clone $targetQuizQuery)
                        ->where('template_key', $sourceQuiz->template_key)
                        ->get();
                }

                if ($targetQuizzes->isEmpty()) {
                    $targetQuizzes = (clone $targetQuizQuery)
                        ->where('title', $sourceQuiz->title)
                        ->get();
                }

                if ($targetQuizzes->isEmpty()) {
                    $fallbackTitle = str_replace($sourceProvince->name, $targetProvince->name, $sourceQuiz->title);
                    $targetQuizzes = (clone $targetQuizQuery)
                        ->where('title', $fallbackTitle)
                        ->get();
                }

                if ($targetQuizzes->isEmpty()) {
                    if (!$createIfMissing) {
                        continue;
                    }

                    $targetCourse = Course::where('province_id', $targetProvince->id)
                        ->orderBy('id')
                        ->first();

                    if (!$targetCourse) {
                        continue;
                    }

                    // Create quiz if it doesn't exist
                    $targetQuiz = Quiz::create([
                        'course_id' => $targetCourse->id,
                        'title' => str_replace($sourceProvince->name, $targetProvince->name, $sourceQuiz->title),
                        'access_level' => $sourceQuiz->access_level,
                        'time_limit' => $sourceQuiz->time_limit,
                        'passing_score' => $sourceQuiz->passing_score,
                        'duration_seconds' => $sourceQuiz->duration_seconds,
                        'question_target' => $sourceQuiz->question_target,
                        'template_key' => $sourceQuiz->template_key,
                    ]);

                    $targetQuizzes = collect([$targetQuiz]);
                }

                foreach ($targetQuizzes as $targetQuiz) {
                    // Find existing synced question
                    $targetQuestion = Question::where('universal_question_id', $universalQuestionId)
                        ->where('quiz_id', $targetQuiz->id)
                        ->first();

                    if ($targetQuestion) {
                        // Update existing question
                        $this->updateQuestionData($targetQuestion, $sourceQuestion);
                    } else {
                        // Create new synced question
                        $targetQuestion = $this->createSyncedQuestion($sourceQuestion, $targetQuiz, $universalQuestionId);
                    }

                    $synced[$targetProvince->name.'#'.$targetQuiz->id] = $targetQuestion->id;
                }
            }
        });

        // Update source question with universal ID if not set
        if (!$sourceQuestion->universal_question_id) {
            $sourceQuestion->update([
                'universal_question_id' => $universalQuestionId,
                'is_universal' => true,
            ]);
        }

        return $synced;
    }

    /**
     * Create a new question synced from source question.
     */
    private function createSyncedQuestion(Question $sourceQuestion, Quiz $targetQuiz, int $universalId): Question
    {
        return Question::create([
            'quiz_id' => $targetQuiz->id,
            'course_id' => $targetQuiz->course_id,
            'universal_question_id' => $universalId,
            'is_universal' => true,
            'question' => $sourceQuestion->question,
            'image' => $sourceQuestion->image,
            'option_a' => $sourceQuestion->option_a,
            'option_b' => $sourceQuestion->option_b,
            'option_c' => $sourceQuestion->option_c,
            'option_d' => $sourceQuestion->option_d,
            'correct_option' => $sourceQuestion->correct_option,
            'category' => $sourceQuestion->category,
            'time_seconds' => $sourceQuestion->time_seconds,
            'explanation' => $sourceQuestion->explanation ?? '',
        ]);
    }

    /**
     * Update question with data from source question.
     */
    private function updateQuestionData(Question $targetQuestion, Question $sourceQuestion): void
    {
        $targetQuestion->update([
            'question' => $sourceQuestion->question,
            'image' => $sourceQuestion->image,
            'option_a' => $sourceQuestion->option_a,
            'option_b' => $sourceQuestion->option_b,
            'option_c' => $sourceQuestion->option_c,
            'option_d' => $sourceQuestion->option_d,
            'correct_option' => $sourceQuestion->correct_option,
            'category' => $sourceQuestion->category,
            'time_seconds' => $sourceQuestion->time_seconds,
            'explanation' => $sourceQuestion->explanation ?? '',
        ]);
    }

    /**
     * Get all synced versions of a question (across all provinces).
     */
    public function getUniversalQuestions(Question $question): array
    {
        $universalId = $question->universal_question_id ?? $question->id;

        return Question::where('universal_question_id', $universalId)
            ->orWhere('id', $universalId)
            ->with('quiz.course.province')
            ->get()
            ->groupBy(fn ($q) => $q->quiz?->course?->province?->name ?? 'Unknown')
            ->toArray();
    }

    /**
     * Mark question as universal and sync to all provinces.
     */
    public function markAsUniversal(Question $question): array
    {
        return $this->syncQuestionToAllProvinces($question);
    }
}
