<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Province;
use Inertia\Inertia;

class ProvinceController extends Controller
{
    /**
     * BC-only: Show British Columbia information.
     * This is read-only; no CRUD operations are allowed.
     */
    public function index()
    {
        $bc = Province::ensureBritishColumbia();
        $bc->load('courses.quizzes');

        return Inertia::render('admin/ProvinceInfo', [
            'province' => $bc,
        ]);
    }

    /**
     * Show BC province details.
     */
    public function show(Province $province = null)
    {
        $bc = Province::ensureBritishColumbia();
        $bc->load('courses.quizzes');

        return Inertia::render('admin/ProvinceInfo', [
            'province' => $bc,
        ]);
    }
}
