<?php

namespace App\Console\Commands;

use App\Models\Province;
use App\Services\ProvinceQuizTemplateService;
use Illuminate\Console\Command;

class StandardizeQuizzes extends Command
{
    protected $signature = 'quizzes:standardize';
    protected $description = 'Ensure all provinces have exactly 15 template quizzes (3 free + 12 premium) and remove extras';

    public function handle()
    {
        $service = new ProvinceQuizTemplateService();
        
        $this->info('Checking and standardizing quizzes for all provinces...\n');
        
        Province::orderBy('name')->each(function (Province $province) use ($service) {
            // First, prune any non-template quizzes
            $deleted = $service->pruneNonTemplateQuizzes($province);
            
            // Then sync to ensure we have exactly 15 template quizzes
            $synced = $service->syncQuizzesForProvince($province);
            
            if ($deleted > 0) {
                $this->warn("  ✓ {$province->name}: Deleted {$deleted} extra quiz(zes), ensured 15 templates");
            } else {
                $this->line("  ✓ {$province->name}: Already has 15 standard quizzes");
            }
        });
        
        $this->info("\n✅ All provinces standardized!");
        
        // Show final counts
        $this->info("\nFinal quiz counts per province:");
        Province::orderBy('name')->each(function (Province $province) {
            $course = $province->course;
            $count = $course ? $course->quizzes()->count() : 0;
            $this->line("  {$province->name}: {$count} quizzes");
        });
    }
}
