<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Province;
use App\Models\Quiz;
use App\Services\ProvinceQuizTemplateService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProvinceQuizProgramController extends Controller
{
    /**
     * BC-only: Show quiz program for British Columbia.
     */
    public function index()
    {
        $bc = Province::ensureBritishColumbia();
        $course = Course::where('province_id', $bc->id)->first();
        $quizCount = $course ? Quiz::where('course_id', $course->id)->count() : 0;

        return Inertia::render('admin/ProvinceQuizProgram', [
            'province' => [
                'id' => $bc->id,
                'name' => $bc->name,
                'slug' => $bc->slug,
                'code' => $bc->code,
                'quiz_count' => $quizCount,
            ],
        ]);
    }

    /**
     * Show BC quiz program details.
     */
    public function show(Province $province = null, ProvinceQuizTemplateService $templates = null)
    {
        $templates ??= app(ProvinceQuizTemplateService::class);
        $bc = Province::ensureBritishColumbia();
        
        $templates->syncQuizzesForProvince($bc);
        $course = Course::where('province_id', $bc->id)->first();
        $quizzes = collect();

        if ($course) {
            $quizzes = Quiz::where('course_id', $course->id)
                ->orderBy('id')
                ->get()
                ->map(function (Quiz $q) {
                    return [
                        'id' => $q->id,
                        'title' => $q->title,
                        'template_key' => $q->template_key,
                        'access_level' => $q->access_level,
                        'questions_count' => $q->questions()->count(),
                    ];
                });
        }

        return Inertia::render('admin/ProvinceQuizProgramShow', [
            'province' => $bc,
            'course' => $course,
            'quizzes' => $quizzes,
        ]);
    }

    /**
     * Sync BC quiz templates.
     */
    public function sync(Request $request, Province $province = null, ProvinceQuizTemplateService $templates = null)
    {
        $templates ??= app(ProvinceQuizTemplateService::class);
        $bc = Province::ensureBritishColumbia();
        
        $n = $templates->syncQuizzesForProvince($bc);

        return redirect()->back()->with('success', "Synced {$n} template quizzes for British Columbia.");
    }

    /**
     * Remove non-template quizzes from BC.
     */
    public function prune(Request $request, Province $province = null, ProvinceQuizTemplateService $templates = null)
    {
        $templates ??= app(ProvinceQuizTemplateService::class);
        $bc = Province::ensureBritishColumbia();
        
        $deleted = $templates->pruneNonTemplateQuizzes($bc);

        return redirect()->back()->with('success', "Removed {$deleted} non-template quizzes from British Columbia.");
    }

    /**
     * Delete a quiz from BC quiz program.
     */
    public function destroyQuiz(Request $request, Quiz $quiz, Province $province = null)
    {
        $bc = Province::ensureBritishColumbia();
        $course = Course::where('province_id', $bc->id)->first();
        
        if (! $course || $quiz->course_id !== $course->id) {
            abort(404);
        }

        $quiz->delete();

        return redirect()->back()->with('success', 'Quiz deleted.');
    }

    /**
     * Reset all BC quiz data and reseed templates.
     */
    public function resetAll(Request $request, ProvinceQuizTemplateService $templates = null)
    {
        $templates ??= app(ProvinceQuizTemplateService::class);
        $request->validate(['confirm' => 'required|in:RESET']);

        $templates->resetAllQuizDataAndReseedTemplates();

        return redirect()->route('admin.quiz-program.index')
            ->with('success', 'All BC quiz data cleared and 15-slot templates recreated.');
    }
}
