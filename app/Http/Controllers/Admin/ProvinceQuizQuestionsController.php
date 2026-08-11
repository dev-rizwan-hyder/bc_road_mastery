<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Province;
use App\Models\Course;
use App\Models\Quiz;
use App\Models\Question;
use Inertia\Inertia;
use Illuminate\Http\Request;

class ProvinceQuizQuestionsController extends Controller
{
    /**
     * BC-only: Show all BC quizzes and questions.
     */
    public function index()
    {
        $bc = Province::ensureBritishColumbia();

        // Get all BC quizzes
        $quizzes = Quiz::whereHas('course', fn ($q) => $q->where('province_id', $bc->id))
            ->with('course.province')
            ->orderBy('id')
            ->get()
            ->map(function (Quiz $quiz) {
                return [
                    'id' => $quiz->id,
                    'title' => $quiz->title,
                    'template_key' => $quiz->template_key,
                    'access_level' => $quiz->access_level,
                    'questions_count' => $quiz->questions()->count(),
                    'category' => $this->getCategoryFromTitle($quiz->title),
                ];
            });

        // Get all BC questions
        $questions = Question::whereHas('quiz.course', fn ($q) => $q->where('province_id', $bc->id))
            ->with('quiz')
            ->orderBy('quiz_id')
            ->orderBy('id')
            ->get()
            ->map(function (Question $question) {
                return [
                    'id' => $question->id,
                    'quiz_id' => $question->quiz_id,
                    'question' => $question->question,
                    'category' => $question->category,
                    'option_a' => $question->option_a,
                    'option_b' => $question->option_b,
                    'option_c' => $question->option_c,
                    'option_d' => $question->option_d,
                    'correct_option' => $question->correct_option,
                    'image_url' => $question->imageUrl(),
                    'time_seconds' => $question->time_seconds,
                ];
            });

        return Inertia::render('admin/ProvinceQuizQuestions', [
            'province' => [
                'id' => $bc->id,
                'name' => $bc->name,
                'slug' => $bc->slug,
            ],
            'quizzes' => $quizzes,
            'questions' => $questions,
        ]);
    }

    private function getCategoryFromTitle(string $title): string
    {
        if (str_contains(strtolower($title), 'sign')) {
            return 'signs';
        }
        if (str_contains(strtolower($title), 'rule')) {
            return 'rules';
        }
        return 'mixed';
    }
}
