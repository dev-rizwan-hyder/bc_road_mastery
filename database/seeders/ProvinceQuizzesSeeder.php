<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Province;
use App\Services\ProvinceQuizTemplateService;

class ProvinceQuizzesSeeder extends Seeder
{
    /**
     * BC-only: Seed quiz templates for British Columbia.
     * Uses the ProvinceQuizTemplateService to create 15 standard quizzes.
     */
    public function run()
    {
        $bc = Province::ensureBritishColumbia();
        $service = app(ProvinceQuizTemplateService::class);
        $service->syncQuizzesForProvince($bc);
    }
}
