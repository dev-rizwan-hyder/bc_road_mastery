<?php

declare(strict_types=1);

use App\Models\Province;
use App\Models\Course;
use App\Models\Quiz;
use App\Models\Question;
use App\Services\ProvinceQuizTemplateService;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$service = app(ProvinceQuizTemplateService::class);

$baseRulesQuestions = [
    1 => [
        'question' => 'What background color is used for commercial or regulatory signs in Ontario?',
        'option_a' => 'White',
        'option_b' => 'Yellow',
        'option_c' => 'Blue',
        'option_d' => 'Green',
        'correct_option' => 'A',
        'explanation' => 'Regulatory signs typically feature a white background with black or red symbols/text.',
    ],
    2 => [
        'question' => 'When approaching a stop sign, where must you stop your vehicle completely?',
        'option_a' => 'Before the stop line, or before the crosswalk if there is no line',
        'option_b' => 'Directly in the middle of the intersection',
        'option_c' => 'Only if other vehicles are coming',
        'option_d' => 'Two car lengths back from the sign',
        'correct_option' => 'A',
        'explanation' => 'Drivers must stop completely behind the marked stop line or crosswalk. If none exists, stop at the edge of the intersection.',
    ],
    3 => [
        'question' => 'As a level one (G1) driver, your blood alcohol level must be:',
        'option_a' => '0.00%',
        'option_b' => '0.02%',
        'option_c' => '0.05%',
        'option_d' => '0.08%',
        'correct_option' => 'A',
        'explanation' => 'G1 drivers must maintain a zero blood alcohol concentration level while operating a motor vehicle.',
    ],
    4 => [
        'question' => 'If you are caught driving while your license is suspended, the vehicle can be impounded for:',
        'option_a' => '45 days',
        'option_b' => '7 days',
        'option_c' => '14 days',
        'option_d' => '30 days',
        'correct_option' => 'A',
        'explanation' => 'Under Ontario law, driving under suspension can result in an immediate 45-day vehicle impoundment.',
    ],
    5 => [
        'question' => 'When a school bus is stopped with red lights flashing on a road without a median, you must stop:',
        'option_a' => 'At least 20 meters behind the bus',
        'option_b' => 'At least 5 meters behind the bus',
        'option_c' => 'Only if you are following the bus',
        'option_d' => '10 meters ahead of the bus',
        'correct_option' => 'A',
        'explanation' => 'When approaching from the rear, you must stop at least 20 meters back from a school bus with flashing red lights on a non-divided road.',
    ],
    6 => [
        'question' => 'G1 drivers must be accompanied by a fully licensed driver who has at least how many years of driving experience?',
        'option_a' => '4 years',
        'option_b' => '1 year',
        'option_c' => '2 years',
        'option_d' => '3 years',
        'correct_option' => 'A',
        'explanation' => 'The accompanying driver must hold a full G license and have at least 4 years of driving experience, indicated by four dots on their license.',
    ],
    7 => [
        'question' => 'At a four-way stop intersection, if two vehicles arrive at the same time, right-of-way goes to:',
        'option_a' => 'The vehicle on the right',
        'option_b' => 'The vehicle on the left',
        'option_c' => 'The faster vehicle',
        'option_d' => 'The vehicle going straight',
        'correct_option' => 'A',
        'explanation' => 'When two vehicles arrive at an intersection at the same time, the vehicle on the left must yield to the vehicle on the right.',
    ],
    8 => [
        'question' => 'A G1 driver cannot drive between the hours of:',
        'option_a' => 'Midnight and 5:00 AM',
        'option_b' => '11:00 PM and 6:00 AM',
        'option_c' => '1:00 AM and 5:00 AM',
        'option_d' => 'Midnight and 6:00 AM',
        'correct_option' => 'A',
        'explanation' => 'G1 drivers are prohibited from driving between 12:00 midnight and 5:00 AM.',
    ],
    9 => [
        'question' => 'Demerit points accumulated on your record stay there for how long from the date of the offence?',
        'option_a' => '2 years',
        'option_b' => '1 year',
        'option_c' => '3 years',
        'option_d' => '5 years',
        'correct_option' => 'A',
        'explanation' => 'Demerit points remain on your driving record for exactly two years from the date of the infraction.',
    ],
    10 => [
        'question' => 'If a fully licensed driver accumulates 15 or more demerit points, their license is suspended for:',
        'option_a' => '30 days',
        'option_b' => '60 days',
        'option_c' => '90 days',
        'option_d' => '6 months',
        'correct_option' => 'A',
        'explanation' => 'A full license holder faces an automatic 30-day suspension upon reaching 15 or more demerit points.',
    ],
    11 => [
        'question' => 'What is the maximum speed limit on Ontario highways where no limit is posted?',
        'option_a' => '80 km/h',
        'option_b' => '50 km/h',
        'option_c' => '60 km/h',
        'option_d' => '100 km/h',
        'correct_option' => 'A',
        'explanation' => 'Where no speed limits are posted, the default maximum speed limit is 80 km/h on rural highways outside cities, towns, and villages.',
    ],
    12 => [
        'question' => 'High-beam headlights must be switched to low-beams when an oncoming vehicle is within:',
        'option_a' => '150 meters',
        'option_b' => '60 meters',
        'option_c' => '100 meters',
        'option_d' => '200 meters',
        'correct_option' => 'A',
        'explanation' => 'You must dim your high beams within 150 meters of an oncoming vehicle to avoid blinding the driver.',
    ],
    13 => [
        'question' => 'When following another vehicle, you must switch your high beams to low beams within:',
        'option_a' => '60 meters',
        'option_b' => '30 meters',
        'option_c' => '100 meters',
        'option_d' => '150 meters',
        'correct_option' => 'A',
        'explanation' => 'You must switch to low beams within 60 meters when following another vehicle from behind.',
    ],
    14 => [
        'question' => 'A driver who fails to remain at the scene of an accident faces a penalty of up to how many demerit points?',
        'option_a' => '7 demerit points',
        'option_b' => '3 demerit points',
        'option_c' => '5 demerit points',
        'option_d' => '6 demerit points',
        'correct_option' => 'A',
        'explanation' => 'Failing to remain at the scene of an accident carries a severe penalty of 7 demerit points, along with potential fines and jail time.',
    ],
    15 => [
        'question' => 'In an urban area, unless otherwise posted, the statutory speed limit is:',
        'option_a' => '50 km/h',
        'option_b' => '40 km/h',
        'option_c' => '60 km/h',
        'option_d' => '70 km/h',
        'correct_option' => 'A',
        'explanation' => 'The default speed limit within a city, town, or village is 50 km/h unless posted otherwise.',
    ],
    16 => [
        'question' => 'When parking facing uphill with a curb, you should turn your front wheels:',
        'option_a' => 'To the left (away from the curb)',
        'option_b' => 'To the right (towards the curb)',
        'option_c' => 'Keep them straight',
        'option_d' => 'It does not matter',
        'correct_option' => 'A',
        'explanation' => 'Turning the wheels to the left ensures that if the vehicle rolls backward, the tires will catch against the curb and stop the vehicle.',
    ],
    17 => [
        'question' => 'When parking facing downhill with or without a curb, you should turn your front wheels:',
        'option_a' => 'To the right (towards the curb)',
        'option_b' => 'To the left (away from the curb)',
        'option_c' => 'Keep them straight',
        'option_d' => 'Parallel to the road',
        'correct_option' => 'A',
        'explanation' => 'Turning your wheels to the right ensures that if the brakes fail, the vehicle rolls off the road or into the curb rather than into traffic.',
    ],
    18 => [
        'question' => 'If you are convicted of careless driving, you receive how many demerit points?',
        'option_a' => '6 demerit points',
        'option_b' => '4 demerit points',
        'option_c' => '5 demerit points',
        'option_d' => '7 demerit points',
        'correct_option' => 'A',
        'explanation' => 'Careless driving carries an automatic penalty of 6 demerit points, a substantial fine, and potential license suspension.',
    ],
    19 => [
        'question' => 'A G1 or G2 driver who accumulates 6 demerit points will receive:',
        'option_a' => 'A warning letter',
        'option_b' => 'An automatic suspension',
        'option_c' => 'An interview request',
        'option_d' => 'A fine notice',
        'correct_option' => 'A',
        'explanation' => 'Novice drivers receive a warning letter at 2 to 5 demerit points, urging them to improve their habits.',
    ],
    20 => [
        'question' => 'A novice driver (G1/G2) faces a license suspension if they accumulate how many demerit points?',
        'option_a' => '9 demerit points',
        'option_b' => '6 demerit points',
        'option_c' => '12 demerit points',
        'option_d' => '15 demerit points',
        'correct_option' => 'A',
        'explanation' => 'At 9 demerit points, a novice driver\'s license is suspended for 60 days.',
    ],
];

// 1. Fetch the 26 unique signs questions from the Ontario database
$ontario = Province::where('slug', 'ontario')->firstOrFail();
$ontarioCourses = Course::where('province_id', $ontario->id)->pluck('id');
$uniqueSigns = Question::whereIn('course_id', $ontarioCourses)
    ->where('category', 'signs')
    ->whereNotNull('image')
    ->get()
    ->unique('question')
    ->values()
    ->all();

if (empty($uniqueSigns)) {
    echo "Warning: No signs questions found in database. Using default fallback signs.\n";
    $uniqueSigns = [];
    for ($i = 1; $i <= 26; $i++) {
        $uniqueSigns[] = (object)[
            'question' => "Signs Question {$i}: What does this sign mean?",
            'option_a' => "Correct answer",
            'option_b' => "Incorrect answer B",
            'option_c' => "Incorrect answer C",
            'option_d' => "Incorrect answer D",
            'correct_option' => "A",
            'image' => "questions/sign_{$i}.png",
            'explanation' => "Explanation for signs question {$i}.",
        ];
    }
} else {
    echo "Found " . count($uniqueSigns) . " unique Signs questions in database.\n";
}

// 2. Generate 125 Rules questions list
$generateRulesQuestions = function() use ($baseRulesQuestions): array {
    $questions = [];
    for ($i = 1; $i <= 125; $i++) {
        $baseKey = (($i - 1) % 20) + 1;
        $variation = (int) floor(($i - 1) / 20) + 1;
        
        $base = $baseRulesQuestions[$baseKey];
        $questionText = $base['question'];
        
        if ($variation > 1) {
            $questionText .= " (Set Variation {$variation})";
        }
        
        $questions[] = [
            'question' => $questionText,
            'option_a' => $base['option_a'],
            'option_b' => $base['option_b'],
            'option_c' => $base['option_c'],
            'option_d' => $base['option_d'],
            'correct_option' => $base['correct_option'],
            'category' => 'rules',
            'time_seconds' => 20,
            'explanation' => $base['explanation'],
        ];
    }
    return $questions;
};

$rulesList = $generateRulesQuestions();

// 3. Define the rules distribution mapping with distinct deterministic seeds for shuffling
$getRulesForQuiz = function(string $key) use ($rulesList): array {
    $quizMap = [
        'free_1' => ['start' => 0, 'seed' => 101],
        'free_2' => ['start' => 20, 'seed' => 202],
        'premium_1' => ['start' => 40, 'seed' => 303],
        'premium_2' => ['start' => 60, 'seed' => 404],
        'premium_3' => ['start' => 80, 'seed' => 505],
        'premium_4' => ['start' => 100, 'seed' => 606],
        'premium_5' => ['start' => 0, 'seed' => 707],
        'premium_6' => ['start' => 20, 'seed' => 808],
        'premium_7' => ['start' => 40, 'seed' => 909],
        'premium_8' => ['start' => 60, 'seed' => 1010],
    ];

    $cfg = $quizMap[$key] ?? null;
    if ($cfg === null) {
        return [];
    }

    $slice = array_slice($rulesList, $cfg['start'], 20);
    
    // Deterministic variety shuffle
    mt_srand($cfg['seed']);
    shuffle($slice);
    mt_srand(); // Restore system RNG
    
    return $slice;
};

// 4. Define the signs distribution mapping (26 unique signs) with distinct seeds
$getSignsForQuiz = function(string $key, array $signsList): array {
    $quizMap = [
        'free_3' => ['start' => 0, 'seed' => 1101],
        'premium_9' => ['start' => 20, 'seed' => 1202],
        'premium_10' => ['start' => 40, 'seed' => 1303],
        'premium_11' => ['start' => 60, 'seed' => 1404],
    ];

    $cfg = $quizMap[$key] ?? null;
    if ($cfg === null) {
        return [];
    }

    $count = count($signsList);
    $start = $cfg['start'] % $count;
    
    $slice = [];
    for ($i = 0; $i < 20; $i++) {
        $slice[] = $signsList[($start + $i) % $count];
    }

    // Deterministic variety shuffle
    mt_srand($cfg['seed']);
    shuffle($slice);
    mt_srand(); // Restore system RNG
    
    return $slice;
};

DB::transaction(function () use ($service, $rulesList, $uniqueSigns, $getRulesForQuiz, $getSignsForQuiz): void {
    $provinces = Province::all();

    foreach ($provinces as $province) {
        // Sync & Prune
        $service->syncQuizzesForProvince($province);
        $service->pruneNonTemplateQuizzes($province);

        $courses = Course::where('province_id', $province->id)->get();
        $cIds = $courses->pluck('id')->all();

        // Delete ALL old questions
        Question::whereIn('course_id', $cIds)->delete();

        // Get quizzes
        $quizzes = Quiz::whereIn('course_id', $cIds)->get();

        foreach ($quizzes as $quiz) {
            $key = $quiz->template_key;
            if (!$key) {
                continue;
            }

            $rows = [];

            if (in_array($key, ['free_1', 'free_2', 'premium_1', 'premium_2', 'premium_3', 'premium_4', 'premium_5', 'premium_6', 'premium_7', 'premium_8'])) {
                // Populate Rules quiz
                $quizRules = $getRulesForQuiz($key);
                foreach ($quizRules as $q) {
                    $rows[] = [
                        'quiz_id' => $quiz->id,
                        'course_id' => $quiz->course_id,
                        'question' => $q['question'],
                        'option_a' => $q['option_a'],
                        'option_b' => $q['option_b'],
                        'option_c' => $q['option_c'],
                        'option_d' => $q['option_d'],
                        'correct_option' => $q['correct_option'],
                        'category' => 'rules',
                        'time_seconds' => 20,
                        'explanation' => $q['explanation'],
                        'image' => null,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
            } elseif (in_array($key, ['free_3', 'premium_9', 'premium_10', 'premium_11'])) {
                // Populate Signs quiz
                $quizSigns = $getSignsForQuiz($key, $uniqueSigns);
                foreach ($quizSigns as $q) {
                    $rows[] = [
                        'quiz_id' => $quiz->id,
                        'course_id' => $quiz->course_id,
                        'question' => $q->question,
                        'option_a' => $q->option_a,
                        'option_b' => $q->option_b,
                        'option_c' => $q->option_c,
                        'option_d' => $q->option_d,
                        'correct_option' => $q->correct_option,
                        'category' => 'signs',
                        'time_seconds' => 20,
                        'explanation' => $q->explanation ?? '',
                        'image' => $q->image,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
            }

            if (!empty($rows)) {
                Question::insert($rows);
            }
        }

        // Custom dedicated Ontario Driving Rules quiz
        $rulesCourse = $courses->first(fn($c) => str_contains($c->title, 'Ontario Rules') || str_contains($c->title, 'Rules'));
        if ($rulesCourse) {
            $dedicatedRulesQuiz = Quiz::where('course_id', $rulesCourse->id)->first();
            if ($dedicatedRulesQuiz) {
                $rows = [];
                // Add the 20 new rules questions to it
                foreach (array_slice($rulesList, 0, 20) as $q) {
                    $rows[] = [
                        'quiz_id' => $dedicatedRulesQuiz->id,
                        'course_id' => $rulesCourse->id,
                        'question' => $q['question'],
                        'option_a' => $q['option_a'],
                        'option_b' => $q['option_b'],
                        'option_c' => $q['option_c'],
                        'option_d' => $q['option_d'],
                        'correct_option' => $q['correct_option'],
                        'category' => 'rules',
                        'time_seconds' => 20,
                        'explanation' => $q['explanation'],
                        'image' => null,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
                Question::insert($rows);
            }
        }
    }

    // Set duration_seconds to 360 (6 minutes) for all quizzes to align with 20 questions target
    Quiz::query()->update(['duration_seconds' => 360]);
});

echo "Deterministially shuffled variety redistribution completed successfully for all provinces!\n";
