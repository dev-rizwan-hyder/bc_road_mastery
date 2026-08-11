<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use App\Services\QuestionSyncService;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('questions:sync-all {--quiz_id=} {--province=} {--template_key=} {--limit=0}', function (QuestionSyncService $syncService) {
    $query = Question::query()
        ->with(['quiz.course.province'])
        ->orderBy('id');

    if ($this->option('quiz_id')) {
        $query->where('quiz_id', (int) $this->option('quiz_id'));
    }

    if ($this->option('province')) {
        $provinceInput = trim((string) $this->option('province'));
        $provinceId = Province::query()
            ->where('name', $provinceInput)
            ->orWhere('slug', $provinceInput)
            ->value('id');

        if (! $provinceId) {
            $this->error('Province not found. Use province slug or exact name, e.g. alberta.');

            return;
        }

        $query->whereHas('quiz.course', function ($q) use ($provinceId) {
            $q->where('province_id', $provinceId);
        });
    }

    if ($this->option('template_key')) {
        $query->whereHas('quiz', function ($q) {
            $q->where('template_key', (string) $this->option('template_key'));
        });
    }

    $limit = (int) $this->option('limit');
    if ($limit > 0) {
        $query->limit($limit);
    }

    $questions = $query->get();

    if ($questions->isEmpty()) {
        $this->warn('No questions found for sync.');

        return;
    }

    $this->info('Syncing '.$questions->count().' source question(s) across provinces...');

    $processed = 0;
    $copies = 0;

    foreach ($questions as $question) {
        $synced = $syncService->syncQuestionToAllProvinces($question, true);
        $processed++;
        $copies += count($synced);
    }

    $this->info('Done. Synced '.$processed.' question(s) and updated/created '.$copies.' province copy row(s).');
})->purpose('Sync existing questions to matching quizzes across all provinces');

Artisan::command('questions:report-template {template_key=free_1} {--category=signs} {--search=}', function () {
    $templateKey = (string) $this->argument('template_key');
    $category = (string) $this->option('category');
    $search = trim((string) $this->option('search'));

    $rows = [];

    Province::query()->orderBy('name')->each(function (Province $province) use (&$rows, $templateKey, $category, $search) {
        $quizzes = Quiz::query()
            ->where('template_key', $templateKey)
            ->whereHas('course', function ($q) use ($province) {
                $q->where('province_id', $province->id);
            })
            ->with('course')
            ->get();

        if ($quizzes->isEmpty()) {
            $rows[] = [
                $province->name,
                '0',
                '0',
                'No matching quiz',
            ];

            return;
        }

        foreach ($quizzes as $quiz) {
            $q = $quiz->questions()->where('category', $category);
            if ($search !== '') {
                $q->where('question', 'like', '%'.$search.'%');
            }

            $rows[] = [
                $province->name,
                (string) $quiz->id,
                (string) $q->count(),
                $quiz->title,
            ];
        }
    });

    $this->table(['Province', 'Quiz ID', 'Match Count', 'Quiz Title'], $rows);
})->purpose('Report template quiz question counts by province');

Artisan::command('questions:sync-one {question_id}', function (QuestionSyncService $syncService) {
    $questionId = (int) $this->argument('question_id');
    $question = Question::with('quiz.course.province')->find($questionId);

    if (! $question) {
        $this->error('Question not found.');

        return;
    }

    $synced = $syncService->syncQuestionToAllProvinces($question, true);
    $this->info('Synced question '.$question->id.' to '.count($synced).' province quiz target(s).');
})->purpose('Force sync one question across all provinces');

Artisan::command('questions:report-one {question_id}', function () {
    $questionId = (int) $this->argument('question_id');
    $source = Question::with('quiz.course.province')->find($questionId);

    if (! $source) {
        $this->error('Question not found.');

        return;
    }

    $universalId = $source->universal_question_id ?: $source->id;

    $rows = Question::query()
        ->with('quiz.course.province')
        ->where(function ($q) use ($universalId, $source) {
            $q->where('universal_question_id', $universalId)
              ->orWhere('id', $source->id);
        })
        ->orderBy('quiz_id')
        ->get()
        ->map(function (Question $q) {
            return [
                $q->id,
                $q->quiz_id,
                $q->quiz?->template_key ?? '-',
                $q->quiz?->course?->province?->name ?? 'Unknown',
                $q->category ?? '-',
                $q->image ? 'yes' : 'no',
                mb_substr((string) $q->question, 0, 80),
            ];
        })
        ->all();

    $this->line('Source question ID: '.$source->id);
    $this->line('Universal ID used: '.$universalId);
    $this->table(['Question ID', 'Quiz ID', 'Template', 'Province', 'Category', 'Has Image', 'Question Preview'], $rows);
})->purpose('Report province copies for one question');

Artisan::command('questions:repair-unsynced {--quiz_id=} {--province=} {--template_key=} {--limit=0}', function (QuestionSyncService $syncService) {
    $query = Question::query()
        ->with('quiz.course.province')
        ->whereNull('universal_question_id')
        ->orderBy('id');

    if ($this->option('quiz_id')) {
        $query->where('quiz_id', (int) $this->option('quiz_id'));
    }

    if ($this->option('province')) {
        $provinceInput = trim((string) $this->option('province'));
        $provinceId = Province::query()
            ->where('name', $provinceInput)
            ->orWhere('slug', $provinceInput)
            ->value('id');

        if (! $provinceId) {
            $this->error('Province not found. Use province slug or exact name, e.g. alberta.');

            return;
        }

        $query->whereHas('quiz.course', function ($q) use ($provinceId) {
            $q->where('province_id', $provinceId);
        });
    }

    if ($this->option('template_key')) {
        $query->whereHas('quiz', function ($q) {
            $q->where('template_key', (string) $this->option('template_key'));
        });
    }

    $limit = (int) $this->option('limit');
    if ($limit > 0) {
        $query->limit($limit);
    }

    $questions = $query->get();

    if ($questions->isEmpty()) {
        $this->warn('No unsynced questions found for the selected filters.');

        return;
    }

    $this->info('Repairing '.$questions->count().' unsynced source question(s)...');

    $processed = 0;
    $copies = 0;

    foreach ($questions as $question) {
        $synced = $syncService->syncQuestionToAllProvinces($question, true);
        $processed++;
        $copies += count($synced);
    }

    $this->info('Done. Repaired '.$processed.' source question(s) and updated/created '.$copies.' province copy row(s).');
})->purpose('Backfill unsynced questions across all provinces');
