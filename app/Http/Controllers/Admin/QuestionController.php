<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Question;
use App\Models\Quiz;
use App\Services\QuestionSyncService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class QuestionController extends Controller
{
    private QuestionSyncService $syncService;

    public function __construct(QuestionSyncService $syncService)
    {
        $this->syncService = $syncService;
    }
    public function index(Request $request)
    {
        $q = Question::with(['course.province', 'quiz.course.province'])->latest();

        if ($request->filled('search')) {
            $q->where('question', 'like', '%'.$request->search.'%');
        }

        if ($request->filled('quiz_id')) {
            $q->where('quiz_id', $request->quiz_id);
        } elseif ($request->filled('course')) {
            $q->where('course_id', $request->course);
        }

        if ($request->filled('category')) {
            $q->where('category', $request->category);
        }

        if ($request->boolean('has_image')) {
            $q->whereNotNull('image')->where('image', '!=', '');
        }

        $questions = $q->paginate(25)
            ->through(function (Question $question) {
                return [
                    'id' => $question->id,
                    'quiz_id' => $question->quiz_id,
                    'course_id' => $question->course_id,
                    'question' => $question->question,
                    'option_a' => $question->option_a,
                    'option_b' => $question->option_b,
                    'option_c' => $question->option_c,
                    'option_d' => $question->option_d,
                    'correct_option' => $question->correct_option,
                    'category' => $question->category,
                    'time_seconds' => $question->time_seconds,
                    'image_url' => $question->imageUrl(),
                    'is_universal' => $question->is_universal,
                    'universal_question_id' => $question->universal_question_id,
                    'quiz' => $question->quiz,
                    'course' => $question->course,
                ];
            })
            ->withQueryString();
        $courses = Course::with('province')->orderBy('title')->get();
        $quizzes = Quiz::with('course.province')->orderBy('title')->get();

        return Inertia::render('admin/Questions', [
            'questions' => $questions,
            'courses' => $courses,
            'quizzes' => $quizzes,
            'filters' => $request->only(['search', 'quiz_id', 'course', 'category', 'has_image']),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'quiz_id' => 'required|exists:quizzes,id',
            'question' => 'required|string',
            'option_a' => 'nullable|string',
            'option_b' => 'nullable|string',
            'option_c' => 'nullable|string',
            'option_d' => 'nullable|string',
            'correct_option' => 'nullable|string|in:A,B,C,D',
            'category' => 'nullable|in:rules,signs',
            'time_seconds' => 'nullable|integer',
            'image' => 'nullable|file|image|max:5120',
        ]);

        $quiz = Quiz::findOrFail($data['quiz_id']);
        $data['course_id'] = $quiz->course_id;

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('questions', 'public');
            $data['image'] = $path;
        }

        $question = Question::create($data);

        // Always sync admin-created questions to all provinces.
        $this->syncService->syncQuestionToAllProvinces($question);

        return redirect()->back()->with('success', 'Question created and synced to all provinces');
    }

    public function update(Request $request, Question $question)
    {
        $data = $request->validate([
            'quiz_id' => 'required|exists:quizzes,id',
            'question' => 'required|string',
            'option_a' => 'nullable|string',
            'option_b' => 'nullable|string',
            'option_c' => 'nullable|string',
            'option_d' => 'nullable|string',
            'correct_option' => 'nullable|string|in:A,B,C,D',
            'category' => 'nullable|in:rules,signs',
            'time_seconds' => 'nullable|integer',
            'image' => 'nullable|file|image|max:5120',
            'remove_image' => 'nullable|boolean',
        ]);

        $quiz = Quiz::findOrFail($data['quiz_id']);
        $data['course_id'] = $quiz->course_id;

        if (($data['remove_image'] ?? false) && $question->image) {
            Storage::disk('public')->delete($question->image);
            $data['image'] = null;
        }

        if ($request->hasFile('image')) {
            if ($question->image) {
                Storage::disk('public')->delete($question->image);
            }
            $path = $request->file('image')->store('questions', 'public');
            $data['image'] = $path;
        }

        unset($data['remove_image']);

        $question->update($data);

        // Always sync admin edits to all provinces.
        $this->syncService->syncQuestionToAllProvinces($question);

        return redirect()->back()->with('success', 'Question updated and synced to all provinces');
    }

    public function destroy(Question $question)
    {
        if ($question->image) {
            Storage::disk('public')->delete($question->image);
        }
        $question->delete();

        return redirect()->back()->with('success', 'Question deleted');
    }

    public function bulk(Request $request)
    {
        $request->validate([
            'quiz_id' => 'required|exists:quizzes,id',
            'payload' => 'required|string',
        ]);

        $quiz = Quiz::findOrFail($request->quiz_id);
        $courseId = $quiz->course_id;

        $lines = preg_split('/\r?\n/', $request->payload);
        $created = 0;
        $synced = 0;
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '') {
                continue;
            }
            $parts = str_getcsv($line);
            if (count($parts) < 2) {
                continue;
            }
            $row = [
                'quiz_id' => $quiz->id,
                'course_id' => $courseId,
                'question' => $parts[0],
                'option_a' => $parts[1] ?? null,
                'option_b' => $parts[2] ?? null,
                'option_c' => $parts[3] ?? null,
                'option_d' => $parts[4] ?? null,
                'correct_option' => isset($parts[5]) ? strtoupper($parts[5]) : null,
                'category' => $parts[6] ?? 'rules',
                'time_seconds' => isset($parts[7]) ? (int) $parts[7] : 20,
            ];
            $question = Question::create($row);
            $synced += count($this->syncService->syncQuestionToAllProvinces($question));
            $created++;
        }

        return redirect()->back()->with('success', "Imported {$created} questions and synced {$synced} province copies");
    }

    public function bulkDestroy(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:questions,id',
        ]);

        $questions = Question::whereIn('id', $request->ids)->get();

        foreach ($questions as $question) {
            if ($question->image) {
                Storage::disk('public')->delete($question->image);
            }
            $question->delete();
        }

        return redirect()->back()->with('success', count($questions) . ' questions deleted');
    }
}
