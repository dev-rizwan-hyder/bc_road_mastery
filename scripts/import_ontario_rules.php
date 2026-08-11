<?php

declare(strict_types=1);

use App\Models\Course;
use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

$ontario = Province::where('slug', 'ontario')->firstOrFail();

$baseQuestions = [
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

// Helper function to generate all 125 questions with variation suffixes
$generateQuestions = function() use ($baseQuestions): array {
    $questions = [];
    for ($i = 1; $i <= 125; $i++) {
        $baseKey = (($i - 1) % 20) + 1;
        $variation = (int) floor(($i - 1) / 20) + 1;
        
        $base = $baseQuestions[$baseKey];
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

$questionsList = $generateQuestions();

DB::transaction(function () use ($ontario, $questionsList): void {
    // 1. Get Ontario courses
    $courses = Course::where('province_id', $ontario->id)->get();
    
    // First, let's identify the specific courses
    $free1Course = $courses->first(fn($c) => str_contains($c->title, 'Free 1'));
    $free2Course = $courses->first(fn($c) => str_contains($c->title, 'Free 2'));
    $free3Course = $courses->first(fn($c) => str_contains($c->title, 'Free 3'));
    $premiumCourse = $courses->first(fn($c) => str_contains($c->title, 'Premium'));
    $rulesCourse = $courses->first(fn($c) => str_contains($c->title, 'Rules'));
    
    // 2. Identify Ontario quizzes
    // Template quizzes belong to the main practice course (usually Course 1, i.e., Free 1)
    $quizzes = Quiz::whereHas('course', fn($q) => $q->where('province_id', $ontario->id))->get();
    
    $templateKeys = ['free_1', 'free_2', 'premium_1', 'premium_2', 'premium_3', 'premium_4', 'premium_5', 'premium_6', 'premium_7', 'premium_8'];
    $templateQuizzes = $quizzes->filter(fn($q) => in_array($q->template_key, $templateKeys));
    $dedicatedRulesQuiz = $quizzes->first(fn($q) => $q->template_key === 'rules' || str_contains($q->title, 'Rules'));
    
    // 3. Clear existing rules questions for Ontario quizzes and courses to prevent duplicates
    $cIds = $courses->pluck('id')->all();
    Question::whereIn('course_id', $cIds)->where('category', 'rules')->delete();
    
    echo "Existing rules questions cleared.\n";

    // 4. Insert all 125 questions into the dedicated rules quiz if it exists
    if ($dedicatedRulesQuiz) {
        $rows = [];
        foreach ($questionsList as $q) {
            $rows[] = array_merge($q, [
                'quiz_id' => $dedicatedRulesQuiz->id,
                'course_id' => $dedicatedRulesQuiz->course_id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
        Question::insert($rows);
        echo "Inserted " . count($rows) . " questions into dedicated Rules Quiz ({$dedicatedRulesQuiz->title}).\n";
    }

    // 5. Insert all 125 questions into each rules template quiz.
    foreach ($templateQuizzes as $quiz) {
        $rows = [];
        foreach ($questionsList as $q) {
            $rows[] = array_merge($q, [
                'quiz_id' => $quiz->id,
                'course_id' => $quiz->course_id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
        Question::insert($rows);
        echo "Inserted " . count($rows) . " questions into Template Quiz ({$quiz->title}).\n";
    }

    // 6. Insert Course-Level Questions (quiz_id = null)
    // Premium course gets all 125 rules questions
    if ($premiumCourse) {
        $rows = [];
        foreach ($questionsList as $q) {
            $rows[] = array_merge($q, [
                'quiz_id' => null,
                'course_id' => $premiumCourse->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
        Question::insert($rows);
        echo "Inserted " . count($rows) . " course-level questions into Premium Course ({$premiumCourse->title}).\n";
    }

    // Free courses get 10 rules questions each
    $freeCourses = [$free1Course, $free2Course, $free3Course];
    foreach ($freeCourses as $idx => $course) {
        if ($course) {
            // Pick a slice of 10 questions
            $startOffset = ($idx * 10) % 125;
            $slice = array_slice($questionsList, $startOffset, 10);
            
            $rows = [];
            foreach ($slice as $q) {
                $rows[] = array_merge($q, [
                    'quiz_id' => null,
                    'course_id' => $course->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
            Question::insert($rows);
            echo "Inserted " . count($rows) . " course-level questions into Free Course ({$course->title}).\n";
        }
    }
});

echo "Import completed successfully!\n";
