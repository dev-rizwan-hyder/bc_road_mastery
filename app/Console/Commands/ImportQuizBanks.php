<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Quiz;
use App\Models\Question;
use App\Models\Answer;

class ImportQuizBanks extends Command
{
    protected $signature = 'quiz:import-banks {path=storage/imports}';
    protected $description = 'Import question bank files and generate province quizzes';

    protected array $mapping = [
        'Ontario' => 'Ontario_G1_800_questions_gift.txt',
        'Quebec' => 'Quebec_800_questions_gift.txt',
        'Nova Scotia' => 'Nova_Scotia_800_questions_gift.txt',
        'New Brunswick' => 'canada_driver_questions_gift.txt',
        'Manitoba' => 'Manitoba_800_questions_gift.txt',
        'British Columbia' => 'BC_ICBC_800_questions_gift.txt',
        'Prince Edward Island' => 'canada_driver_questions_gift.txt',
        'Saskatchewan' => 'Saskatchewan_800_questions_gift.txt',
        'Alberta' => 'Alberta_800_questions_gift.txt',
    ];

    public function handle()
    {
        $base = base_path($this->argument('path'));

        foreach ($this->mapping as $province => $file) {
            $full = $base . DIRECTORY_SEPARATOR . $file;
            if (!file_exists($full)) {
                $this->warn("File missing for $province: $full");
                continue;
            }

            $this->info("Importing $province from $file");
            $questions = $this->parseGiftFile($full);

            // create 5 quizzes, first two free
            for ($q = 1; $q <= 5; $q++) {
                $isPremium = $q > 2;
                $quiz = Quiz::create([
                    'title' => "$province - Quiz $q",
                    'province' => $province,
                    'is_premium' => $isPremium,
                ]);

                $start = ($q - 1) * 20;
                $slice = array_slice($questions, $start, 20);

                foreach ($slice as $item) {
                    $question = Question::create([
                        'quiz_id' => $quiz->id,
                        'text' => $item['question'],
                    ]);

                    foreach ($item['answers'] as $idx => $ans) {
                        Answer::create([
                            'question_id' => $question->id,
                            'text' => $ans['text'],
                            'is_correct' => $ans['correct'],
                        ]);
                    }
                }
            }
        }

        $this->info('Import finished.');
        return 0;
    }

    protected function parseGiftFile(string $path): array
    {
        $content = file_get_contents($path);
        $blocks = preg_split('/\r?\n\s*\r?\n/', $content);
        $out = [];

        foreach ($blocks as $block) {
            $lines = array_values(array_filter(array_map('trim', explode("\n", $block))));
            if (count($lines) === 0) continue;

            // naive parsing: first line is question, following lines that start with = or ~ or - or simply text are answers
            $question = $lines[0];
            $answers = [];

            for ($i = 1; $i < count($lines); $i++) {
                $line = $lines[$i];
                // remove leading markers
                $correct = false;
                if (strpos($line, '=') === 0) {
                    $correct = true;
                    $line = ltrim(substr($line, 1));
                } elseif (preg_match('/^\{.*=.*\}/', $line)) {
                    // GIFT inline correct answer style, extract options
                    $opts = trim($line);
                    $opts = trim($opts, '{}');
                    $parts = preg_split('/\s*~\s*/', $opts);
                    foreach ($parts as $p) {
                        $is = strpos($p, '=') === 0;
                        $text = ltrim($p, '=');
                        $answers[] = ['text' => $text, 'correct' => $is];
                    }
                    continue 2;
                }

                // strip common leading markers
                $line = preg_replace('/^[\-\*\>\s]+/', '', $line);
                $answers[] = ['text' => $line, 'correct' => $correct];
            }

            // if no answers found, skip
            if (count($answers) === 0) continue;

            // ensure exactly 4 answers: pad or trim
            if (count($answers) < 4) {
                while (count($answers) < 4) $answers[] = ['text' => 'Option', 'correct' => false];
            } elseif (count($answers) > 4) {
                $answers = array_slice($answers, 0, 4);
            }

            // if none marked correct, mark first
            $hasCorrect = false;
            foreach ($answers as $a) if (!empty($a['correct'])) { $hasCorrect = true; break; }
            if (!$hasCorrect) {
                $answers[0]['correct'] = true;
            }

            $out[] = ['question' => $question, 'answers' => $answers];
        }

        return $out;
    }
}
