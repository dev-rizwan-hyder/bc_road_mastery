<?php

namespace App\Console\Commands;

use App\Services\ProvinceQuizTemplateService;
use Illuminate\Console\Command;

class SyncQuizTemplatesCommand extends Command
{
    protected $signature = 'quiz:sync-templates {--reset : Delete all attempts, questions, quizzes, courses and reseed 15 quizzes per province} {--force : Skip confirmation when using --reset}';

    protected $description = 'Ensure each province has the 15-slot quiz template (3 free + 12 premium).';

    public function handle(ProvinceQuizTemplateService $templates): int
    {
        if ($this->option('reset')) {
            if (! $this->option('force') && ! $this->confirm('This deletes ALL quiz attempts, questions, quizzes, and courses. Continue?')) {
                return self::SUCCESS;
            }
            $templates->resetAllQuizDataAndReseedTemplates();
            $this->info('Reset complete. Templates recreated for all provinces.');

            return self::SUCCESS;
        }

        $templates->syncAllProvinces();
        $this->info('Templates synced for all provinces.');

        return self::SUCCESS;
    }
}
