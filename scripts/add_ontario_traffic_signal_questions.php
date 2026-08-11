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
        'At a green light, what may a driver do after yielding as required?',
        'Turn left, go straight, or turn right after yielding to vehicles and pedestrians in the intersection.',
        'Go straight only.',
        'Turn right only.',
        'Proceed without yielding.',
        'A'
    ),
    makeQuestion(
        'A yellow (amber) traffic light means:',
        'Speed up to clear the intersection.',
        'Stop if you can do so safely; otherwise proceed with caution.',
        'Pedestrians always have a Dont Walk signal.',
        'You may turn left without yielding.',
        'B'
    ),
    makeQuestion(
        'A red traffic light means you must:',
        'Slow down and continue if clear.',
        'Stop only if pedestrians are present.',
        'Stop only if police are nearby.',
        'Come to a complete stop at the proper stopping point.',
        'D'
    ),
    makeQuestion(
        'Unless prohibited by a sign, turning right on a red light is allowed only after:',
        'A rolling stop.',
        'Flashing headlights twice.',
        'A complete stop and waiting until the way is clear.',
        'Waiting exactly three seconds.',
        'C'
    ),
    makeQuestion(
        'A flashing red traffic light requires you to:',
        'Treat it like a yield sign.',
        'Come to a complete stop and proceed only when safe.',
        'Stop only if another vehicle is present.',
        'Maintain speed and proceed cautiously.',
        'B'
    ),
    makeQuestion(
        'A flashing yellow traffic light means:',
        'Stop fully before proceeding.',
        'The signal is broken; turn around.',
        'Drive with caution through the intersection.',
        'Pedestrians may not cross.',
        'C'
    ),
    makeQuestion(
        'When traffic lights are blank due to power loss, drivers should:',
        'Treat the intersection like an all-way stop and proceed cautiously.',
        'Assume they have right-of-way if on the larger road.',
        'Proceed at normal speed.',
        'Only follow traffic behind them.',
        'A'
    ),
    makeQuestion(
        'The pedestrian WALK signal is shown as:',
        'A white walking symbol.',
        'A green arrow.',
        'A yellow hand.',
        'A red circle.',
        'A'
    ),
    makeQuestion(
        'A flashing or steady orange hand pedestrian signal means:',
        'Begin crossing quickly.',
        'Cross only if no vehicles are visible.',
        'Do not begin crossing.',
        'Vehicles must stop but pedestrians may start.',
        'C'
    ),
    makeQuestion(
        'A flashing red beacon over an intersection or stop sign means:',
        'Slow down and continue.',
        'Come to a complete stop, then proceed when safe.',
        'Use hazard lights and continue.',
        'Proceed only if turning right.',
        'B'
    ),
];

$premiumQuestions = [
    makeQuestion(
        'A flashing green light or left-pointing green arrow with green light is called:',
        'A transit priority signal.',
        'An advanced green signal.',
        'A blank signal.',
        'A railway pre-signal.',
        'B'
    ),
    makeQuestion(
        'At a simultaneous left-turn signal (left green arrow with red light), drivers should:',
        'Wait for a full green circle first.',
        'Proceed straight only.',
        'Turn left from the left-turn lane when safe.',
        'Stop and wait for pedestrians only.',
        'C'
    ),
    makeQuestion(
        'After a left-turn green arrow, a yellow arrow means:',
        'Start your left turn quickly.',
        'Do not start a left turn; stop if safe or complete with caution if already committed.',
        'Traffic in all directions must stop.',
        'Pedestrians may begin crossing.',
        'B'
    ),
    makeQuestion(
        'A transit priority signal (white vertical bar on dark background) means:',
        'Only taxis may proceed.',
        'All traffic may proceed straight.',
        'Transit vehicles may move while conflicting traffic and pedestrians must yield.',
        'Pedestrians always have right-of-way over transit.',
        'C'
    ),
    makeQuestion(
        'In a fully protected left turn phase, a green left arrow with through-traffic red means:',
        'Left-turn traffic may turn from the left-turn lane.',
        'No movement is allowed.',
        'Only right turns are allowed.',
        'Through traffic has priority.',
        'A'
    ),
    makeQuestion(
        'In fully protected left-turn intersections, when through traffic gets green, left-turn drivers may:',
        'Begin left turns if no cars are coming.',
        'Not begin left turns unless a left-turn signal permits it.',
        'Turn left only from the right lane.',
        'Turn left after honking.',
        'B'
    ),
    makeQuestion(
        'Pedestrians may not cross on a flashing green or left-turn green arrow unless:',
        'A police officer waves them across.',
        'Traffic is light.',
        'A pedestrian signal tells them to cross.',
        'They cross very quickly.',
        'C'
    ),
    makeQuestion(
        'At an intersection pedestrian signal with push-buttons, pedestrians should:',
        'Wait for any green traffic light only.',
        'Use the push-button to activate the walk signal.',
        'Cross whenever there is no car nearby.',
        'Ignore the signal and follow drivers.',
        'B'
    ),
    makeQuestion(
        'If a pedestrian started crossing on WALK and then the hand appears, they should:',
        'Turn back immediately to the curb they left.',
        'Sit and wait in the lane.',
        'Continue quickly to a safe area; they still have right-of-way while crossing.',
        'Yield to turning vehicles and stop in place.',
        'C'
    ),
    makeQuestion(
        'A flashing yellow beacon above an intersection, warning sign, or obstruction means:',
        'Stop completely before proceeding.',
        'Drive with caution.',
        'The road is closed.',
        'Only commercial vehicles may pass.',
        'B'
    ),
];

$province = Province::where('slug', 'ontario')->firstOrFail();
$course = Course::where('province_id', $province->id)->where('is_active', true)->firstOrFail();

$freeQuiz = Quiz::where('course_id', $course->id)->where('template_key', 'free_3')->firstOrFail();
$premiumQuiz = Quiz::where('course_id', $course->id)->where('template_key', 'premium_10')->firstOrFail();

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
            // Update content but do not overwrite the image with null
            $question->update(array_diff_key($row, ['image' => null]));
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
