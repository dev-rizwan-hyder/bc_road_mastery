<?php

declare(strict_types=1);

use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use App\Services\ProvinceQuizTemplateService;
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
    string $correct,
    string $category
): array {
    return [
        'question' => $question,
        'image' => null,
        'option_a' => $optionA,
        'option_b' => $optionB,
        'option_c' => $optionC,
        'option_d' => $optionD,
        'correct_option' => $correct,
        'category' => $category,
        'time_seconds' => 20,
    ];
}

$quizDefinitions = [
    [
        'template_key' => 'free_1',
        'title' => 'Rules of the Road 1',
        'questions' => [
            makeQuestion('When a school bus is stopped with red lights flashing and its stop arm extended, you must stop:', 'Only if you are behind the bus.', 'At least 20 metres away if approaching from the front.', 'Only if there are children crossing.', '5 metres away in all directions.', 'B', 'rules'),
            makeQuestion('As a G1 driver, your blood alcohol level must be:', '0.05%', '0.02%', 'Zero.', '0.08%', 'C', 'rules'),
            makeQuestion('When two vehicles reach an uncontrolled intersection at the same time, right-of-way goes to:', 'The vehicle on the left.', 'The vehicle on the right.', 'The vehicle traveling faster.', 'The vehicle on the larger road.', 'B', 'rules'),
            makeQuestion('To get your vehicle out of a skid, you should first:', 'Brake hard.', 'Steer in the direction you want to go.', 'Steer in the opposite direction of the skid.', 'Shift into neutral.', 'B', 'rules'),
            makeQuestion('When approaching a flashing red traffic light, you must:', 'Slow down and proceed with caution.', 'Stop, and proceed only when it is safe to do so.', 'Stop and wait for a green light.', 'Yield to traffic, but a full stop is not required.', 'B', 'rules'),
            makeQuestion('If you are involved in an accident where someone is injured, you must:', 'Report it within 48 hours.', 'Report it only if damage exceeds $2,000.', 'Report the accident to the local police immediately.', 'Move the injured person immediately.', 'C', 'rules'),
            makeQuestion('Under the Move Over law, when approaching a stopped emergency vehicle with flashing lights, you must:', 'Stop and wait for instructions.', 'Slow down and move into another lane if it is safe to do so.', 'Speed up to clear the area quickly.', 'Only slow down; moving over is optional.', 'B', 'rules'),
            makeQuestion('A G1 driver must be accompanied by a driver who has at least:', '2 years of driving experience.', '4 years of driving experience and a valid Class G licence.', '1 year of driving experience.', 'A valid G2 licence.', 'B', 'rules'),
            makeQuestion('When may you lend your driver\'s licence to someone else?', 'In an emergency.', 'If they are learning to drive.', 'Never.', 'Only for identification purposes.', 'C', 'rules'),
            makeQuestion('At a 4-way stop, if two cars arrive at the same time, who goes first?', 'The car turning left.', 'The car on the left.', 'The car on the right.', 'The car going straight.', 'C', 'rules'),
            makeQuestion('How many demerit points do you receive for failing to remain at the scene of an accident?', '3 points.', '6 points.', '7 points.', '9 points.', 'C', 'rules'),
            makeQuestion('When changing lanes, you should always:', 'Check your mirrors only.', 'Check your mirrors, signal, and check your blind spot.', 'Honk to warn others.', 'Speed up before merging.', 'B', 'rules'),
            makeQuestion('A high-occupancy vehicle (HOV) lane is reserved for:', 'Emergency vehicles only.', 'Vehicles carrying a specific minimum number of people.', 'Electric vehicles only.', 'Trucks and commercial vehicles.', 'B', 'rules'),
            makeQuestion('If your brakes fail, you should first:', 'Turn off the engine.', 'Pump the brake pedal fast and hard.', 'Shift into a higher gear.', 'Use the horn and hope for the best.', 'B', 'rules'),
            makeQuestion('You must use your low-beam headlights when following another vehicle within:', '30 metres.', '60 metres.', '150 metres.', '100 metres.', 'B', 'rules'),
            makeQuestion('When a police officer signals you to pull over, you should:', 'Stop in the middle of the lane.', 'Pull over to the right as far as possible and stop.', 'Stop only at a gas station.', 'Slow down but keep driving until you reach a parking lot.', 'B', 'rules'),
            makeQuestion('Fines for speeding in a construction zone with workers present are:', 'Lowered.', 'Doubled.', 'Remained the same.', 'Tripled.', 'B', 'rules'),
            makeQuestion('When parking facing uphill with a curb, you should turn your wheels:', 'Toward the curb.', 'Away from the curb (to the left).', 'Straight ahead.', 'It doesn\'t matter.', 'B', 'rules'),
            makeQuestion('A G1 driver cannot drive between the hours of:', '10 PM and 5 AM.', 'Midnight and 5 AM.', '11 PM and 6 AM.', '9 PM and 6 AM.', 'B', 'rules'),
            makeQuestion('You must yield the right-of-way to all pedestrians:', 'Only at intersections.', 'Only if they have a Walk signal.', 'At all marked or unmarked crosswalks.', 'Only if they are in a school zone.', 'C', 'rules'),
        ],
    ],
    [
        'template_key' => 'free_3',
        'title' => 'Rules of the Road 2',
        'questions' => [
            makeQuestion('When a streetcar is stopped to take on or discharge passengers and there is no safety zone, what does the law require you to do?', 'Pass on the left with caution.', 'Sound your horn and pass slowly.', 'Stop 2 metres behind the rear doors where passengers are getting on or off.', 'Stop only if there are children present.', 'C', 'rules'),
            makeQuestion('In what position on the roadway must you be before making a left turn from a one-way street onto another one-way street?', 'In the center of the roadway.', 'In the left-hand lane, close to the left curb.', 'In the right-hand lane, close to the right curb.', 'Any lane is fine as long as you signal.', 'B', 'rules'),
            makeQuestion('When lights are required for driving, high-beam headlights must be switched to low-beams within how many metres of an oncoming vehicle?', '30 metres.', '60 metres.', '100 metres.', '150 metres.', 'D', 'rules'),
            makeQuestion('If a tire blows out while you are driving at a high speed, you should:', 'Brake hard to stop immediately.', 'Take your foot off the gas and steer firmly in the direction you want to go.', 'Shift to neutral and turn off the engine.', 'Accelerate to keep the car straight.', 'B', 'rules'),
            makeQuestion('Which of the following has the right-of-way over all others at an intersection when the signal is green?', 'Vehicles turning left.', 'Pedestrians crossing with the light.', 'Vehicles turning right.', 'All of the above have equal right-of-way.', 'B', 'rules'),
            makeQuestion('If you are convicted of drinking and driving for the first time, you will lose your licence for at least:', '6 months.', '1 year.', '2 years.', '3 months.', 'B', 'rules'),
            makeQuestion('When descending a steep hill, a good safe-driving practice is to:', 'Turn off the ignition.', 'Gear down and allow the engine to assist in braking.', 'Disengage the clutch and coast.', 'Apply the brakes firmly and continuously.', 'B', 'rules'),
            makeQuestion('If you are a G1 or G2 driver and you accumulate 9 or more demerit points within a 2-year period, your licence will be suspended for:', '30 days.', '60 days.', '90 days.', '6 months.', 'B', 'rules'),
            makeQuestion('When approaching a railway crossing where an electrical or mechanical signal device is warning of an approaching train, you must:', 'Stop 2 metres from the nearest rail.', 'Stop at least 5 metres from the nearest rail.', 'Slow down and proceed if no train is visible.', 'Speed up to cross before the train arrives.', 'B', 'rules'),
            makeQuestion('You are required to report an accident to the police if the total damage to property or vehicles appears to be more than:', '$500.', '$1,000.', '$2,000.', '$5,000.', 'C', 'rules'),
            makeQuestion('A driver may be required to attend an interview regarding their driving record after accumulating:', '3 points.', '6 points (for novice drivers) or 9 points (for full G).', '12 points.', '15 points.', 'B', 'rules'),
            makeQuestion('When a car is stopped to allow a pedestrian to cross at a marked crosswalk, you should:', 'Pass the car on the left.', 'Pass the car on the right.', 'Not pass any vehicle that has stopped for a pedestrian.', 'Sound your horn to encourage the pedestrian to move faster.', 'C', 'rules'),
            makeQuestion('When driving in heavy fog, you should use:', 'High-beam headlights.', 'Low-beam headlights.', 'Parking lights only.', 'No lights at all.', 'B', 'rules'),
            makeQuestion('What must a driver do before entering a highway from a private road or driveway?', 'Blow the horn and proceed.', 'Yield the right-of-way to all vehicles approaching on the highway.', 'Enter as quickly as possible.', 'Stop only if there is a stop sign.', 'B', 'rules'),
            makeQuestion('If you are involved in a reportable accident, you must make a report to your nearest provincial or municipal police officer:', 'Within 24 hours.', 'Within 48 hours.', 'Immediately.', 'Only if you are at fault.', 'C', 'rules'),
            makeQuestion('Most automobile skids are the result of:', 'Under-inflated tires.', 'Driving too fast for road conditions.', 'Mechanical failure.', 'Poor visibility.', 'B', 'rules'),
            makeQuestion('If you are driving and your cell phone rings, what should you do?', 'Answer it quickly.', 'Let it go to voicemail or pull over safely to the side of the road.', 'Check the text message while stopped at a red light.', 'Hand the phone to a passenger.', 'B', 'rules'),
            makeQuestion('When a police officer signals you to pull over and you do not stop, you may:', 'Be fined.', 'Have your licence suspended.', 'Serve time in prison.', 'All of the above.', 'D', 'rules'),
            makeQuestion('Under the demerit point system, at what point will a fully licensed (G) driver be sent a warning letter?', '6 to 8 points.', '2 to 3 points.', '9 points.', '15 points.', 'A', 'rules'),
            makeQuestion('A no parking sign means:', 'You can never stop your vehicle there.', 'You may stop to load or unload passengers or merchandise, but not leave the car.', 'You can park there for 5 minutes.', 'You can park there on weekends.', 'B', 'rules'),
        ],
    ],
    [
        'template_key' => 'premium_2',
        'title' => 'Rules of the Road 3',
        'questions' => [
            makeQuestion('When a driver is signaled by a police officer to stop and they fail to do so, they can be fined up to:', '$5,000', '$10,000', '$25,000', '$1,000', 'B', 'rules'),
            makeQuestion('As a G1 driver, you must be accompanied by a driver who has a blood alcohol level of less than:', '0.08%', '0.02%', '0.05% (unless they are under 22, then it must be zero)', '0.10%', 'C', 'rules'),
            makeQuestion('If you are involved in a collision where the property damage is $2,000 or more, you must:', 'Report it to your insurance company only.', 'Report it to the police or a Collision Reporting Centre immediately.', 'Wait 48 hours before reporting.', 'Only report it if someone is injured.', 'B', 'rules'),
            makeQuestion('When a streetcar is stopped to let passengers on or off and there is a safety zone, you should:', 'Stop and wait behind the streetcar.', 'Pass with caution.', 'Pass on the left side only.', 'Sound your horn and pass quickly.', 'B', 'rules'),
            makeQuestion('How many demerit points will be added to your record for following too closely?', '2 points', '3 points', '4 points', '6 points', 'C', 'rules'),
            makeQuestion('If you are convicted of careless driving, you will receive how many demerit points?', '3 points', '5 points', '6 points', '7 points', 'C', 'rules'),
            makeQuestion('When driving on a highway, if you miss your exit, you should:', 'Back up on the shoulder.', 'Make a U-turn across the median.', 'Drive to the next exit.', 'Stop and wait for a break in traffic to turn around.', 'C', 'rules'),
            makeQuestion('In Ontario, you must notify the Ministry of Transportation of a change in your name or address within:', '6 days', '10 days', '15 days', '30 days', 'A', 'rules'),
            makeQuestion('When approaching an intersection where the signal light is out of order, you must:', 'Slow down and proceed with caution.', 'Treat it like a four-way stop.', 'Yield to traffic on the right.', 'Stop only if other cars are present.', 'B', 'rules'),
            makeQuestion('Except when passing or turning left, you should drive your vehicle:', 'In the center of the road.', 'In the right-hand lane.', 'In the left-hand lane.', 'On the shoulder.', 'B', 'rules'),
            makeQuestion('When a school bus is stopped with red lights flashing on a road with a median strip, traffic coming from the front:', 'Must stop 20 metres away.', 'Does not need to stop.', 'Must stop and wait for the bus to move.', 'Must slow down to 20 km/h.', 'B', 'rules'),
            makeQuestion('If a commercial vehicle is more than 2 metres wide and 9 metres long, what is the minimum following distance behind it on a highway?', '30 metres', '60 metres', '100 metres', '150 metres', 'B', 'rules'),
            makeQuestion('A HOV lane (High Occupancy Vehicle) may be used by:', 'Any vehicle turning right in the next 500 metres.', 'Vehicles carrying the minimum number of people specified on the sign.', 'Any vehicle during off-peak hours.', 'Only emergency vehicles.', 'B', 'rules'),
            makeQuestion('When two cars reach a 4-way stop at the same time, the right-of-way should be given to:', 'The vehicle on the left.', 'The vehicle on the right.', 'The vehicle going straight.', 'The vehicle turning right.', 'B', 'rules'),
            makeQuestion('If your driver\'s licence is suspended, you may:', 'Drive in an emergency.', 'Drive to and from work only.', 'Not drive under any circumstances.', 'Drive only with a licensed driver in the seat.', 'C', 'rules'),
            makeQuestion('To prevent highway hypnosis on long trips, you should:', 'Drink plenty of coffee.', 'Stop and rest every two hours or 200 kilometres.', 'Keep the car very warm.', 'Stare fixedly at the center line.', 'B', 'rules'),
            makeQuestion('If a person\'s driver\'s licence is suspended for the first time under the Criminal Code, it will be for:', '6 months', '1 year', '2 years', '5 years', 'B', 'rules'),
            makeQuestion('When passing a cyclist, you must maintain a minimum distance of:', '0.5 metres', '1 metre', '2 metres', '3 metres', 'B', 'rules'),
            makeQuestion('You must shine your high-beam headlights no further than:', '60 metres', '100 metres', '110 metres', '150 metres', 'D', 'rules'),
            makeQuestion('When parking on a hill without a curb, you should turn your wheels:', 'To the left.', 'To the right (towards the edge of the road).', 'Straight ahead.', 'It does not matter.', 'B', 'rules'),
        ],
    ],
    [
        'template_key' => 'premium_3',
        'title' => 'Rules of the Road 4',
        'questions' => [
            makeQuestion('A G1 driver may not drive on 400-series highways unless accompanied by:', 'Any licensed driver.', 'A licensed driving instructor.', 'A parent with a G licence.', 'A friend with 4 years of experience.', 'B', 'rules'),
            makeQuestion('How many demerit points are assigned for failing to stop for a school bus?', '3 points', '6 points', '7 points', '9 points', 'B', 'rules'),
            makeQuestion('If you are approaching an intersection and the light changes from green to amber, you should:', 'Speed up to clear the intersection.', 'Stop, if you can do so safely. If not, proceed with caution.', 'Always stop, even if you are in the middle of the intersection.', 'Sound your horn and keep going.', 'B', 'rules'),
            makeQuestion('When may you drive at the maximum speed limit?', 'At any time.', 'Only during the day.', 'Only when road and weather conditions are ideal.', 'Whenever you are in a hurry.', 'C', 'rules'),
            makeQuestion('If you are convicted of a second Catching the Wave offense, your licence will be suspended for:', '30 days', '2 years', 'A minimum of 10 years.', 'Life.', 'C', 'rules'),
            makeQuestion('You are required by law to keep a safe distance behind the vehicle in front of you. A good rule is:', 'One car length for every 10 km/h.', 'The two-second rule.', '10 metres at all times.', '50 metres at all times.', 'B', 'rules'),
            makeQuestion('When entering a roundabout, you must yield to:', 'Traffic entering from the right.', 'Traffic already in the roundabout.', 'No one; you have the right of way.', 'Pedestrians only.', 'B', 'rules'),
            makeQuestion('If your accelerator sticks, you should:', 'Turn off the key immediately.', 'Shift to neutral and brake firmly to a safe stop.', 'Shift to a lower gear and use the emergency brake.', 'Pull the gas pedal up with your foot while driving.', 'B', 'rules'),
            makeQuestion('When a vehicle is turning left at an intersection, it must yield to:', 'Traffic behind it.', 'Oncoming traffic and pedestrians.', 'Traffic from the right only.', 'No one.', 'B', 'rules'),
            makeQuestion('Which of the following is considered stunt driving in Ontario?', 'Driving 20 km/h over the limit.', 'Driving 40 km/h or more over the limit where the speed limit is less than 80 km/h.', 'Failing to signal a turn.', 'Passing a car on the right.', 'B', 'rules'),
            makeQuestion('When parking your vehicle on any hill, you should always:', 'Leave the car in neutral.', 'Set your parking (emergency) brake.', 'Leave the engine running.', 'Keep your lights on.', 'B', 'rules'),
            makeQuestion('Under the demerit point system, if a full G driver reaches 15 points, their licence is suspended for:', '30 days', '60 days', '90 days', '6 months', 'A', 'rules'),
            makeQuestion('What is the minimum fine for using a hand-held device while driving?', '$200', '$615 (if settled out of court)', '$1,000', '$5,000', 'B', 'rules'),
            makeQuestion('When driving near a large truck, you should stay out of its No-Zone, which is:', 'The area directly in front of the truck.', 'The large blind spots behind and on both sides of the truck.', 'The left-hand lane only.', 'The lane to the right of the truck.', 'B', 'rules'),
            makeQuestion('If you are involved in a collision and someone is injured, you must:', 'Move them to the side of the road.', 'Give them a drink of water.', 'Keep them warm and do not move them unless necessary.', 'Drive them to the hospital yourself.', 'C', 'rules'),
            makeQuestion('A flashing green light at an intersection means:', 'The light is about to turn red.', 'You may go straight only.', 'You may turn left, turn right, or go straight.', 'The intersection is closed.', 'C', 'rules'),
            makeQuestion('If you are convicted of failing to wear a seatbelt, you will receive:', '2 demerit points', '3 demerit points', '4 demerit points', 'No points, just a fine.', 'A', 'rules'),
            makeQuestion('At a railway crossing, the train is always:', 'Required to stop for cars.', 'Moving slower than it looks.', 'Moving faster than it looks and cannot stop quickly.', 'Required to yield to emergency vehicles.', 'C', 'rules'),
            makeQuestion('When you see a Slow Moving Vehicle sign on a vehicle, it means it travels at:', '40 km/h or less.', '50 km/h or less.', '60 km/h or less.', '20 km/h or less.', 'A', 'rules'),
            makeQuestion('To become a fully licensed (Class G) driver, you must complete the graduated licensing process within:', '2 years', '3 years', '5 years', '10 years', 'C', 'rules'),
        ],
    ]
];

$quizDefinitions[] = [
    'template_key' => 'premium_6',
    'title' => 'Mixed Review 1',
    'questions' => $quizDefinitions[0]['questions'],
];

$quizDefinitions[] = [
    'template_key' => 'premium_7',
    'title' => 'Mixed Review 2',
    'questions' => $quizDefinitions[1]['questions'],
];

$quizDefinitions[] = [
    'template_key' => 'premium_8',
    'title' => 'Mixed Review 3',
    'questions' => $quizDefinitions[2]['questions'],
];

function uniqueQuestionPool(array $quizDefinitions, string $category): array
{
    $pool = [];
    $seen = [];

    foreach ($quizDefinitions as $definition) {
        foreach ($definition['questions'] as $question) {
            if ($question['category'] !== $category || isset($seen[$question['question']])) {
                continue;
            }

            $pool[] = $question;
            $seen[$question['question']] = true;
        }
    }

    return $pool;
}

function pickQuestionSet(array $pool, int $start, int $target = 20): array
{
    if ($pool === []) {
        return [];
    }

    $questions = [];
    $count = count($pool);

    for ($i = 0; $i < $target; $i++) {
        $questions[] = $pool[($start + $i) % $count];
    }

    return $questions;
}

$rulesPool = uniqueQuestionPool($quizDefinitions, 'rules');
$templateDefinitions = ProvinceQuizTemplateService::templateDefinitions('Ontario');

$rulesQuizzes = [];
$categoryOffsets = ['rules' => 0];

foreach ($templateDefinitions as $templateKey => $meta) {
    if ($meta['category'] === 'rules') {
        $questions = pickQuestionSet($rulesPool, $categoryOffsets['rules']);
        $categoryOffsets['rules'] += 20;

        $rulesQuizzes[] = [
            'template_key' => $templateKey,
            'title' => $meta['title'],
            'questions' => $questions,
        ];
    }
}

$province = Province::where('slug', 'ontario')->firstOrFail();
$templates = app(ProvinceQuizTemplateService::class);
$templates->syncQuizzesForProvince($province);
$course = $templates->ensureCourse($province);

$course->update([
    'title' => 'Ontario G1 Practice Test 1 (2026 Edition)',
    'description' => 'Ontario G1 curated quiz bank for 2026 edition.',
    'is_free' => true,
]);

DB::transaction(function () use ($course, $rulesQuizzes): void {
    $quizMap = Quiz::where('course_id', $course->id)
        ->get()
        ->keyBy('template_key');

    // ONLY DELETE RULES QUESTIONS!
    Question::where('course_id', $course->id)->where('category', 'rules')->delete();

    foreach ($rulesQuizzes as $definition) {
        /** @var Quiz $quiz */
        $quiz = $quizMap[$definition['template_key']];
        $quiz->update([
            'title' => $definition['title'],
            'question_target' => 20,
            'time_limit' => 6,
            'passing_score' => 80,
            'duration_seconds' => 360,
        ]);

        foreach ($definition['questions'] as $question) {
            Question::updateOrCreate(
                [
                    'quiz_id' => $quiz->id,
                    'course_id' => $course->id,
                    'question' => $question['question'],
                ],
                [
                    'option_a' => $question['option_a'],
                    'option_b' => $question['option_b'],
                    'option_c' => $question['option_c'],
                    'option_d' => $question['option_d'],
                    'correct_option' => $question['correct_option'],
                    'category' => $question['category'],
                    'time_seconds' => $question['time_seconds'],
                ]
            );
        }
    }
});

$summary = Quiz::where('course_id', $course->id)
    ->orderBy('id')
    ->get()
    ->map(fn (Quiz $quiz) => [
        'id' => $quiz->id,
        'title' => $quiz->title,
        'category' => App\Services\ProvinceQuizTemplateService::templateCategory($quiz->template_key),
        'questions_count' => $quiz->questions()->count(),
        'access_level' => $quiz->access_level,
    ]);

echo json_encode([
    'course' => $course->title,
    'total_questions' => Question::where('course_id', $course->id)->count(),
    'quizzes' => $summary,
], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), PHP_EOL;
