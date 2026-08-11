<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Province;
use App\Models\Question;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class GiftQuestionImporter extends Seeder
{
    /**
     * Run the database seeds.
     * Expects a GIFT-format file at database/seeders/questions.gift
     * It will create provinces, a sample free course per province, and import questions into each course.
     */
    public function run(): void
    {
        $provinces = [
            ['code' => 'on', 'name' => 'Ontario'],
            ['code' => 'ab', 'name' => 'Alberta'],
            ['code' => 'bc', 'name' => 'British Columbia'],
            ['code' => 'mb', 'name' => 'Manitoba'],
            ['code' => 'sk', 'name' => 'Saskatchewan'],
            ['code' => 'qc', 'name' => 'Quebec'],
            ['code' => 'ns', 'name' => 'Nova Scotia'],
            ['code' => 'nb', 'name' => 'New Brunswick'],
            ['code' => 'nl', 'name' => 'Newfoundland and Labrador'],
            ['code' => 'pe', 'name' => 'Prince Edward Island'],
            ['code' => 'yt', 'name' => 'Yukon'],
            ['code' => 'nt', 'name' => 'Northwest Territories'],
            ['code' => 'nu', 'name' => 'Nunavut'],
        ];

        // create provinces
        foreach ($provinces as $p) {
            Province::updateOrCreate(['code' => $p['code']], ['name' => $p['name']]);
        }

        $giftPath = database_path('seeders/questions.gift');
        if (!file_exists($giftPath)) {
            $this->command->info("GIFT file not found at: $giftPath. Please add your questions.gift file and re-run the seeder.");
            return;
        }

        $content = file_get_contents($giftPath);
        $blocks = preg_split('/\n\s*\n/', $content);

        $parsed = [];

        foreach ($blocks as $block) {
            $block = trim($block);
            if ($block === '') continue;

            // Try to extract question text and answers inside { }
            if (preg_match('/\{(.*)\}/s', $block, $m)) {
                $answersBlock = trim($m[1]);
                $questionText = preg_replace('/::.*::/','', $block); // remove id
                $questionText = preg_replace('/\{.*\}/s','', $questionText);
                $questionText = trim($questionText);

                // Extract correct answer (lines starting with =)
                $lines = preg_split('/\r?\n|\\n/', $answersBlock);
                $options = [];
                $correct = null;
                foreach ($lines as $line) {
                    $line = trim($line);
                    if ($line === '') continue;
                    if (strpos($line, '=') === 0) {
                        $opt = substr($line,1);
                        $correct = trim($opt);
                        $options[] = trim($opt);
                    } elseif (strpos($line, '~') === 0) {
                        $options[] = trim(substr($line,1));
                    }
                }

                // normalize options to A-D
                while (count($options) < 4) $options[] = 'N/A';

                $correctIndex = null;
                foreach ($options as $i => $opt) {
                    if ($opt === $correct) {
                        $correctIndex = $i;
                        break;
                    }
                }
                if ($correctIndex === null) {
                    // fallback: first option
                    $correctIndex = 0;
                }

                $parsed[] = [
                    'question' => $questionText,
                    'option_a' => $options[0],
                    'option_b' => $options[1],
                    'option_c' => $options[2],
                    'option_d' => $options[3],
                    'correct_option' => ['A','B','C','D'][$correctIndex],
                    'category' => Str::contains(strtolower($questionText),'sign') ? 'signs' : 'rules',
                    'time_seconds' => 20,
                ];
            }
        }

        if (empty($parsed)) {
            $this->command->info('No questions parsed from GIFT file. Check formatting.');
            return;
        }

        // For each province create 3 free courses + 1 premium and assign 20 questions each (10 rules + 10 signs)
        foreach (Province::all() as $province) {
            $courses = [];
            for ($i = 1; $i <= 3; $i++) {
                $courses[] = Course::create([
                    'province_id' => $province->id,
                    'title' => $province->name . " G1 Practice - Free {$i}",
                    'description' => 'Auto-imported questions (free) for ' . $province->name,
                    'is_free' => true,
                ]);
            }

            // premium course
            $premium = Course::create([
                'province_id' => $province->id,
                'title' => $province->name . ' G1 Practice - Premium',
                'description' => 'Premium full access for ' . $province->name,
                'is_free' => false,
            ]);

            // Prepare categorized pools
            $rulesPool = array_values(array_filter($parsed, fn($p) => $p['category'] === 'rules'));
            $signsPool = array_values(array_filter($parsed, fn($p) => $p['category'] === 'signs'));

            if (count($rulesPool) < 10 || count($signsPool) < 10) {
                $this->command->warn('Not enough categorized questions to fill 10 rules + 10 signs per course for ' . $province->name . '. Filling from overall pool.');
                $rulesPool = $parsed;
                $signsPool = $parsed;
            }

            // helper to pick random unique questions
            $pick = function (&$pool, $count) {
                $out = [];
                shuffle($pool);
                for ($i = 0; $i < $count && $i < count($pool); $i++) {
                    $out[] = $pool[$i];
                }
                return $out;
            };

            // For each free course, attach 20 questions (10 rules + 10 signs)
            foreach ($courses as $course) {
                $selectedRules = $pick($rulesPool, 10);
                $selectedSigns = $pick($signsPool, 10);
                $selected = array_merge($selectedRules, $selectedSigns);

                foreach ($selected as $q) {
                    Question::create(array_merge($q, ['course_id' => $course->id]));
                }
            }

            // For premium course, attach larger set (all parsed)
            foreach ($parsed as $q) {
                Question::create(array_merge($q, ['course_id' => $premium->id]));
            }

            $this->command->info('Created 3 free + 1 premium courses and populated questions for ' . $province->name);
        }

        $this->command->info('GIFT import complete.');
    }
}
