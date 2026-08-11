<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Course;

class QuizController extends Controller
{
    public function index()
    {
        $courses = Course::withCount('questions')->get();
        return Inertia::render('admin/Quizzes', ['courses' => $courses]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['title'=>'required|string','description'=>'nullable|string','is_free'=>'nullable|boolean','province_id'=>'nullable|exists:provinces,id']);
        Course::create($data);
        return redirect()->back()->with('success','Quiz created');
    }

    public function destroy(Course $course)
    {
        $course->delete();
        return redirect()->back()->with('success','Quiz deleted');
    }
}
