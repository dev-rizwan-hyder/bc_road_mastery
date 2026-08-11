<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class GenerateQuizSQL extends Command
{
    protected $signature = 'quiz:generate-sql {path=storage/imports} {--out=storage/imports/province_quizzes.sql}';
    protected $description = 'Parse GIFT files and generate SQL insert statements instead of inserting into DB';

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
        $outPath = base_path($this->option('out'));
        $sql = "SET FOREIGN_KEY_CHECKS=0;\nTRUNCATE TABLE quizzes; TRUNCATE TABLE questions; TRUNCATE TABLE answers;\nSET FOREIGN_KEY_CHECKS=1;\n\n";
        $quizId = 1;
        $questionId = 1;
        $answerId = 1;

        foreach ($this->mapping as $province => $file) {
            $full = $base . DIRECTORY_SEPARATOR . $file;
            if (!file_exists($full)) {
                $this->warn("File missing for $province: $full");
                continue;
            }

            $this->info("Processing $province");
            $questions = $this->parseGiftFile($full);

            for ($q = 1; $q <= 5; $q++) {
                $isPremium = $q > 2 ? 1 : 0;
                $title = addslashes("$province - Quiz $q");
                $prov = addslashes($province);
                $sql .= "INSERT INTO quizzes (id,title,province,is_premium,created_at,updated_at) VALUES ($quizId,'$title','$prov',$isPremium,NOW(),NOW());\n";

                $start = ($q - 1) * 20;
                $slice = array_slice($questions, $start, 20);

                foreach ($slice as $item) {
                    $qtext = addslashes($item['question']);
                    $sql .= "INSERT INTO questions (id,quiz_id,text,created_at,updated_at) VALUES ($questionId,$quizId,'$qtext',NOW(),NOW());\n";

                    foreach ($item['answers'] as $ans) {
                        $atext = addslashes($ans['text']);
                        $is = $ans['correct'] ? 1 : 0;
                        $sql .= "INSERT INTO answers (id,question_id,text,is_correct,created_at,updated_at) VALUES ($answerId,$questionId,'$atext',$is,NOW(),NOW());\n";
                        $answerId++;
                    }

                    $questionId++;
                }

                $quizId++;
            }
        }

        file_put_contents($outPath, $sql);
        $this->info("SQL written to $outPath");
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
            $question = $lines[0];
            $answers = [];

            for ($i = 1; $i < count($lines); $i++) {
                $line = $lines[$i];
                $correct = false;
                if (strpos($line, '=') === 0) {
                    $correct = true;
                    $line = ltrim(substr($line, 1));
                } elseif (preg_match('/^\{.*=.*\}/', $line)) {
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

                $line = preg_replace('/^[\-\*\>\s]+/', '', $line);
                $answers[] = ['text' => $line, 'correct' => $correct];
            }

            if (count($answers) === 0) continue;
            if (count($answers) < 4) {
                while (count($answers) < 4) $answers[] = ['text' => 'Option', 'correct' => false];
            } elseif (count($answers) > 4) {
                $answers = array_slice($answers, 0, 4);
            }

            $hasCorrect = false;
            foreach ($answers as $a) if (!empty($a['correct'])) { $hasCorrect = true; break; }
            if (!$hasCorrect) $answers[0]['correct'] = true;

            $out[] = ['question' => $question, 'answers' => $answers];
        }

        return $out;
    }
}
