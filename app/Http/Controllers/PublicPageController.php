<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Province;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class PublicPageController extends Controller
{
    public function provinces()
    {
        $provinces = Province::publicCatalog()
            ->withCount('courses')
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'code']);

        return Inertia::render('Provinces', [
            'provinces' => $provinces,
        ]);
    }

    public function quizzes()
    {
        abort(404);
    }

    public function contact()
    {
        return Inertia::render('Contact', [
            'supportEmail' => 'support@drivertests.ca',
        ]);
    }
}