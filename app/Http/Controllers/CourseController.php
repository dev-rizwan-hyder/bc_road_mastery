<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Province;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CourseController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        
        // BC-only: All courses are for British Columbia
        $province = Province::ensureBritishColumbia();

        $courses = Course::with([
            'province',
            'quizzes' => fn ($qq) => $qq->orderBy('id'),
        ])->where('province_id', $province->id)
            ->orderBy('title')
            ->get();

        return Inertia::render('Courses', [
            'courses' => $courses,
            'isPremiumUser' => (bool) ($user?->hasActiveSubscription()),
            'province' => [
                'id' => $province->id,
                'name' => $province->name,
                'slug' => $province->slug,
                'code' => $province->code,
            ],
        ]);
    }
}
