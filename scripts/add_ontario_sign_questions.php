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

function makeQuestion(
    string $question,
    string $optionA,
    string $optionB,
    string $optionC,
    string $optionD,
    string $correctOption,
    ?string $image = null
): array {
    return [
        'question' => $question,
        'image' => $image,
        'option_a' => $optionA,
        'option_b' => $optionB,
        'option_c' => $optionC,
        'option_d' => $optionD,
        'correct_option' => $correctOption,
        'category' => 'signs',
        'time_seconds' => 20,
    ];
}

$freeQuestions = [
    makeQuestion(
        'What does a stop sign require you to do?',
        'Slow down and proceed if clear.',
        'Stop only for pedestrians.',
        'Come to a complete stop and proceed only when safe.',
        'Honk before entering the intersection.',
        'C'
    ),
    makeQuestion(
        'A five-sided fluorescent yellow/green sign with children symbols means:',
        'Railway crossing ahead.',
        'School zone ahead. Slow down and watch for children.',
        'Pedestrian-only street.',
        'Playground parking area.',
        'B'
    ),
    makeQuestion(
        'What does a yield sign mean?',
        'You must always stop for 3 seconds.',
        'You may ignore cross traffic if you are first.',
        'Traffic in the intersection or close to it goes first.',
        'Speed up to merge quickly.',
        'C'
    ),
    makeQuestion(
        'An X-shaped white sign with red outline warns of:',
        'A school crossing.',
        'A railway crossing ahead.',
        'A hospital zone.',
        'A no-passing zone.',
        'B'
    ),
    makeQuestion(
        'What does a Do Not Enter sign mean?',
        'You may enter only during daytime.',
        'You must not enter that road.',
        'You may enter if no vehicles are coming.',
        'Only buses may enter.',
        'B'
    ),
    makeQuestion(
        'What does a No Parking sign mean?',
        'You cannot stop for any reason.',
        'You may park for up to 5 minutes.',
        'You may stop only to load/unload passengers or merchandise, but not park.',
        'Parking is allowed on weekends only.',
        'C'
    ),
    makeQuestion(
        'A Keep Right sign near a traffic island means:',
        'Pass on either side of the island.',
        'Stop beside the island.',
        'Keep to the right of the island.',
        'Turn left at the island.',
        'C'
    ),
    makeQuestion(
        'What does a No U-turn sign indicate?',
        'U-turns are allowed with caution.',
        'Do not turn to go in the opposite direction.',
        'Only trucks may make U-turns.',
        'You must turn around at the next light.',
        'B'
    ),
    makeQuestion(
        'A school-zone speed sign with flashing yellow lights means:',
        'The speed limit is optional during school hours.',
        'The lower posted speed limit applies while lights are flashing.',
        'Stop until lights turn off.',
        'Only school buses must slow down.',
        'B'
    ),
    makeQuestion(
        'At a pedestrian crossover sign, drivers must:',
        'Maintain speed and honk once.',
        'Stop only if children are crossing.',
        'Be prepared to stop and yield right-of-way to pedestrians.',
        'Yield only when the road is one lane.',
        'C'
    ),
];

$premiumQuestions = [
    makeQuestion(
        'The sign Slower Traffic Keep Right tells drivers to:',
        'Stay in the left lane to avoid merges.',
        'Use any lane at any speed.',
        'Keep right unless passing on multi-lane roads.',
        'Drive only on the shoulder when slow.',
        'C'
    ),
    makeQuestion(
        'On a multi-lane highway with no centre median divider, when a school bus lights are flashing you must:',
        'Stop only if you are behind the bus.',
        'Stop when approaching from either direction.',
        'Continue if in the far-left lane.',
        'Slow down to 20 km/h and pass.',
        'B'
    ),
    makeQuestion(
        'A High Occupancy Vehicle (HOV) lane sign means:',
        'Only motorcycles can use the lane.',
        'Only emergency vehicles can use the lane.',
        'Only buses or vehicles with the required minimum passengers may use it.',
        'All vehicles must use the lane during rush hour.',
        'C'
    ),
    makeQuestion(
        'Lane-use arrow signs above lanes indicate:',
        'Suggested directions only.',
        'The directions drivers in each lane must follow.',
        'Directions for trucks only.',
        'The nearest parking lot entrance.',
        'B'
    ),
    makeQuestion(
        'A Roundabout Ahead sign with circular arrows means:',
        'Stop completely before entering every roundabout lane.',
        'Traffic in the roundabout moves clockwise.',
        'Reduce speed; traffic in the roundabout moves counter-clockwise.',
        'U-turns are prohibited near roundabouts.',
        'C'
    ),
    makeQuestion(
        'A Divided Highway Begins sign tells you to:',
        'Drive in the centre of both roadways.',
        'Keep to the right-hand road because directions are separated.',
        'Turn around at the divider.',
        'Merge into oncoming traffic.',
        'B'
    ),
    makeQuestion(
        'A Right Lane Ends sign means drivers in that lane must:',
        'Stop immediately and wait for police.',
        'Speed up and pass all traffic.',
        'Merge safely into the lane to the left.',
        'Move onto the shoulder and continue.',
        'C'
    ),
    makeQuestion(
        'A Hidden School Bus Stop warning sign means:',
        'No school buses are allowed on this road.',
        'School buses stop here but do not use flashing red lights.',
        'Slow down and watch for children and buses with flashing red lights.',
        'Only buses must stop in this area.',
        'C'
    ),
    makeQuestion(
        'In a designated construction zone with workers present, speeding fines are:',
        'Reduced by half.',
        'Doubled.',
        'Unchanged.',
        'Applied only to commercial vehicles.',
        'B'
    ),
    makeQuestion(
        'Temporary detour marker signs instruct drivers to:',
        'Leave the road immediately and park.',
        'Follow the detour route until returning to the regular route.',
        'Ignore detour signs if GPS says otherwise.',
        'Use only local streets.',
        'B'
    ),
];

$province = Province::where('slug', 'ontario')->firstOrFail();
$course = Course::where('province_id', $province->id)->where('is_active', true)->firstOrFail();

$freeQuiz = Quiz::where('course_id', $course->id)->where('template_key', 'free_3')->firstOrFail();
$premiumQuiz = Quiz::where('course_id', $course->id)->where('template_key', 'premium_9')->firstOrFail();

$freeQuiz->update(['question_target' => 10]);
$premiumQuiz->update(['question_target' => 10]);

$addToQuiz = static function (Quiz $quiz, array $rows): array {
    $added = 0;
    $skipped = 0;

    foreach ($rows as $row) {
        $question = Question::where('quiz_id', $quiz->id)
            ->where('question', $row['question'])
            ->first();

        if ($question) {
            // Remove null values so we don't overwrite existing images with null
            $updateData = array_filter($row, fn($value) => !is_null($value));
            $question->update($updateData);
            $skipped++;
            continue;
        }

        Question::create(array_merge($row, [
            'quiz_id' => $quiz->id,
            'course_id' => $quiz->course_id,
        ]));

        $added++;
    }

    return ['added' => $added, 'skipped' => $skipped];
};

DB::transaction(function () use ($freeQuiz, $premiumQuiz, $freeQuestions, $premiumQuestions, $addToQuiz): void {
    $freeResult = $addToQuiz($freeQuiz, $freeQuestions);
    $premiumResult = $addToQuiz($premiumQuiz, $premiumQuestions);

    echo json_encode([
        'province' => 'ontario',
        'course_id' => $freeQuiz->course_id,
        'free_quiz' => [
            'template_key' => $freeQuiz->template_key,
            'added' => $freeResult['added'],
            'skipped' => $freeResult['skipped'],
            'total_now' => Question::where('quiz_id', $freeQuiz->id)->count(),
            'question_target' => $freeQuiz->fresh()->question_target,
        ],
        'premium_quiz' => [
            'template_key' => $premiumQuiz->template_key,
            'added' => $premiumResult['added'],
            'skipped' => $premiumResult['skipped'],
            'total_now' => Question::where('quiz_id', $premiumQuiz->id)->count(),
            'question_target' => $premiumQuiz->fresh()->question_target,
        ],
    ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), PHP_EOL;
});
