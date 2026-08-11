<?php

declare(strict_types=1);

use App\Models\Course;
use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use App\Services\ProvinceQuizTemplateService;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

function item(string $prompt, string $answer, string $category): array
{
    return [
        'prompt' => $prompt,
        'answer' => $answer,
        'category' => $category,
    ];
}

function buildRows(array $items, int $quizId, int $courseId): array
{
    $rows = [];
    $answers = array_values(array_map(fn (array $item) => $item['answer'], $items));
    $count = count($items);

    foreach ($items as $index => $item) {
        $distractors = [];
        for ($offset = 1; count($distractors) < 3 && $offset < $count; $offset++) {
            $candidate = $answers[($index + $offset) % $count];
            if ($candidate !== $item['answer'] && ! in_array($candidate, $distractors, true)) {
                $distractors[] = $candidate;
            }
        }

        $options = $distractors;
        $correctPosition = $index % 4;
        array_splice($options, $correctPosition, 0, [$item['answer']]);
        $options = array_pad($options, 4, 'None of the above');
        $letters = ['A', 'B', 'C', 'D'];

        $rows[] = [
            'quiz_id' => $quizId,
            'course_id' => $courseId,
            'question' => $item['prompt'],
            'image' => null,
            'option_a' => $options[0],
            'option_b' => $options[1],
            'option_c' => $options[2],
            'option_d' => $options[3],
            'correct_option' => $letters[$correctPosition],
            'category' => $item['category'],
            'time_seconds' => 20,
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    return $rows;
}

$quizDefinitions = [
    [
        'template_key' => 'free_1',
        'title' => 'Free Practice Quiz 1',
        'items' => [
            item('When a school bus stops with red lights flashing on an undivided road, what should you do?', 'Stop well back and wait until the lights stop flashing.', 'rules'),
            item('What blood alcohol reading is allowed for a G1 driver?', 'Zero blood alcohol.', 'rules'),
            item('If two vehicles arrive together at an uncontrolled intersection, who has the right-of-way?', 'The vehicle on the right.', 'rules'),
            item('What should you do at a flashing red traffic signal?', 'Come to a complete stop and proceed when safe.', 'rules'),
            item('What is the first thing to do if your vehicle begins to skid?', 'Ease off the accelerator and steer where you want to go.', 'rules'),
            item('What should you do if a collision causes injury?', 'Contact police right away and remain at the scene.', 'rules'),
            item('What does Ontarios move-over law require near stopped emergency vehicles?', 'Slow down and move over a lane when it is safe.', 'rules'),
            item('Who may accompany a G1 driver?', 'A fully licensed driver with at least four years of experience.', 'rules'),
            item('Can you ever lend your drivers licence to someone else?', 'No, you must never lend your licence.', 'rules'),
            item('At a four-way stop, if two drivers stop at the same time, who usually goes first?', 'The driver on the right.', 'rules'),
            item('During which hours may a G1 driver not drive?', 'From midnight until 5 a.m.', 'rules'),
            item('What should you do when an amber light appears and you can stop safely?', 'Stop before entering the intersection.', 'rules'),
            item('What is the safest way to enter a road from a private driveway?', 'Yield to traffic already on the road.', 'rules'),
            item('If a police officer gives directions that differ from a sign, what should you follow?', 'The police officers directions.', 'rules'),
            item('How quickly must you report an address change to the Ministry?', 'Within six days.', 'rules'),
            item('What must you do before changing lanes?', 'Signal, check mirrors, and check your blind spot.', 'rules'),
            item('Which side of the road should you normally drive on?', 'The right-hand side except when passing or turning left.', 'rules'),
            item('How should you react when railway warning lights activate?', 'Stop and stay at least five metres from the nearest rail.', 'rules'),
            item('Which headlights should you use in fog?', 'Low-beam headlights.', 'rules'),
            item('Who must wear a seatbelt when one is available?', 'Every driver and passenger.', 'rules'),
        ],
    ],
    [
        'template_key' => 'free_2',
        'title' => 'Free Practice Quiz 2',
        'items' => [
            item('What does an eight-sided red sign mean?', 'Stop completely before moving on.', 'signs'),
            item('What does an upside-down triangle sign tell you?', 'Yield the right-of-way.', 'signs'),
            item('What does a yellow diamond sign usually mean?', 'A warning is ahead.', 'signs'),
            item('What does an orange diamond sign usually indicate?', 'Temporary construction or road work conditions.', 'signs'),
            item('What does a green circle on a sign mean?', 'The movement shown is permitted or required.', 'signs'),
            item('What does a red circle with a slash mean?', 'The action shown is prohibited.', 'signs'),
            item('What does a blue sign with a white H usually indicate?', 'A hospital is nearby.', 'signs'),
            item('What does a fluorescent pentagon sign mean?', 'You are entering a school area.', 'signs'),
            item('What does a sign with a car and skid marks warn about?', 'The road may be slippery when wet.', 'signs'),
            item('What does a deer symbol on a warning sign mean?', 'Watch for deer crossing the road.', 'signs'),
            item('What does a keep-right sign instruct you to do?', 'Pass to the right of the island or obstruction.', 'signs'),
            item('What does a no right turn sign mean?', 'Right turns are not allowed there.', 'signs'),
            item('What does a railway crossbuck mark?', 'A railway crossing ahead.', 'signs'),
            item('What does a dead-end sign tell you?', 'The road does not continue through.', 'signs'),
            item('What does the wheelchair symbol on a parking sign mean?', 'Parking is reserved for permit holders with accessibility needs.', 'signs'),
            item('What does a black number on a white speed sign show?', 'The maximum legal speed in good conditions.', 'signs'),
            item('What does a narrow bridge sign warn about?', 'The bridge width is reduced ahead.', 'signs'),
            item('What does a curve sign with a right arrow mean?', 'The road curves to the right ahead.', 'signs'),
            item('What does a pedestrian crossing warning sign mean?', 'Watch for people crossing the road ahead.', 'signs'),
            item('What does a person with a shovel on a sign mean?', 'Road work is ahead.', 'signs'),
        ],
    ],
    [
        'template_key' => 'free_3',
        'title' => 'Free Practice Quiz 3',
        'items' => [
            item('What is a good general following-distance rule in normal conditions?', 'Keep at least a two-second gap.', 'rules'),
            item('What should you do first if the accelerator sticks?', 'Shift to neutral and steer to a safe stop.', 'rules'),
            item('What should you try first if your brakes suddenly fail?', 'Pump the brake pedal firmly.', 'rules'),
            item('If a front tire blows out at speed, what helps most?', 'Hold the wheel firmly and ease off the gas.', 'rules'),
            item('What is the safest way to go down a steep hill?', 'Use a lower gear so the engine helps control speed.', 'rules'),
            item('If you miss your highway exit, what should you do?', 'Take the next exit instead of backing up.', 'rules'),
            item('How much room should you leave when passing a cyclist?', 'At least one metre where possible.', 'rules'),
            item('What should you do if your phone rings while driving?', 'Ignore it or pull over safely before using it.', 'rules'),
            item('What helps prevent highway hypnosis on long trips?', 'Take regular rest breaks.', 'rules'),
            item('What does a no parking sign still allow?', 'A brief stop to pick up or drop off passengers if safe and legal.', 'rules'),
            item('When parking uphill with a curb, which way should the wheels point?', 'Away from the curb.', 'rules'),
            item('When parking downhill with a curb, which way should the wheels point?', 'Toward the curb.', 'rules'),
            item('When parking on a hill with no curb, which way should the wheels point?', 'Toward the side of the road.', 'rules'),
            item('What must you do when a streetcar stops without a safety zone?', 'Stop at least two metres behind the rear doors.', 'rules'),
            item('How close to an oncoming vehicle must you switch from high beams to low beams?', 'Within 150 metres.', 'rules'),
            item('How close to a vehicle ahead must you switch to low beams?', 'Within 60 metres.', 'rules'),
            item('What often happens to speeding fines in construction areas with workers present?', 'They are doubled.', 'rules'),
            item('How should you treat an intersection if the traffic lights are dark?', 'Treat it like a four-way stop.', 'rules'),
            item('When must a property-damage-only collision be reported in Ontario?', 'When total damage appears to be $2,000 or more.', 'rules'),
            item('Can you drive for any reason while your licence is suspended?', 'No, you cannot drive while suspended.', 'rules'),
        ],
    ],
    [
        'template_key' => 'premium_1',
        'title' => 'Premium Practice Quiz 1',
        'items' => [
            item('Where should you position your vehicle for a left turn from one one-way street to another?', 'In the lane nearest the left curb.', 'rules'),
            item('Where should you position your vehicle for a right turn?', 'Close to the right edge of the roadway.', 'rules'),
            item('Who must a left-turning driver yield to on a green light?', 'Oncoming traffic and crossing pedestrians.', 'rules'),
            item('What should you do before turning right on a red light where it is allowed?', 'Stop completely and proceed only when safe.', 'rules'),
            item('Who has the right-of-way when entering a roundabout?', 'Vehicles already inside the roundabout.', 'rules'),
            item('What should you do when an emergency vehicle approaches with siren and flashing lights?', 'Pull to the right and stop.', 'rules'),
            item('What does a lane-use arrow with ONLY mean?', 'You must travel only in the direction shown from that lane.', 'rules'),
            item('Who do you yield to when backing out of a parking space?', 'All pedestrians and moving traffic.', 'rules'),
            item('May you pass a vehicle stopped at a crosswalk for a pedestrian?', 'No, you must not pass it.', 'rules'),
            item('How close may you park to a fire hydrant?', 'Not within three metres.', 'rules'),
            item('When is a U-turn unsafe and illegal?', 'When visibility is limited and it cannot be made safely.', 'rules'),
            item('What should you do if your wheels leave the pavement?', 'Ease off the gas and return gradually when safe.', 'rules'),
            item('Where should you stop at a stop sign if there is a stop line?', 'Before the stop line.', 'rules'),
            item('How should you use an acceleration lane on a freeway?', 'Build speed and merge when there is a safe gap.', 'rules'),
            item('What must you do before pulling away from the curb?', 'Signal and yield to traffic already on the road.', 'rules'),
            item('On a road without a median, what must oncoming traffic do for a stopped school bus?', 'Stop until the bus lights stop flashing.', 'rules'),
            item('On a road divided by a median, what must oncoming traffic do for a stopped school bus?', 'It may continue if separated by the median.', 'rules'),
            item('What should you do at a flashing amber light?', 'Slow down and proceed carefully.', 'rules'),
            item('When should you choose the correct lane for a turn?', 'Well before reaching the intersection.', 'rules'),
            item('What is the main purpose of the horn?', 'To warn others of danger.', 'rules'),
        ],
    ],
    [
        'template_key' => 'premium_2',
        'title' => 'Premium Practice Quiz 2',
        'items' => [
            item('When may a G1 driver use a 400-series highway?', 'Only when accompanied by a licensed driving instructor in a dual-control vehicle.', 'rules'),
            item('Where must the qualified accompanying driver sit with a G1 driver?', 'In the front passenger seat.', 'rules'),
            item('What must every vehicle occupant use when available?', 'A properly worn seatbelt or approved restraint.', 'rules'),
            item('What can happen to a novice licence at nine or more demerit points?', 'It can be suspended.', 'rules'),
            item('When is a fully licensed driver usually sent a warning letter under the demerit system?', 'At six to eight points.', 'rules'),
            item('What can happen at fifteen demerit points for a fully licensed driver?', 'A 30-day suspension can be imposed.', 'rules'),
            item('How many demerit points are attached to failing to remain at the scene of a collision?', 'Seven demerit points.', 'rules'),
            item('How many demerit points can careless driving add?', 'Six demerit points.', 'rules'),
            item('How many demerit points can failing to stop for a school bus add?', 'Six demerit points.', 'rules'),
            item('How many demerit points can following too closely add?', 'Four demerit points.', 'rules'),
            item('What speed-related behaviour can count as stunt driving on a road posted below 80 km/h?', 'Driving 40 km/h or more over the limit.', 'rules'),
            item('What is the minimum first-time Criminal Code suspension for impaired driving?', 'One year.', 'rules'),
            item('How quickly must you report a change to your name or address on your licence?', 'Within six days.', 'rules'),
            item('What should you always carry when driving?', 'Your valid drivers licence.', 'rules'),
            item('What must you do if a police officer signals you to stop?', 'Pull over safely as soon as possible.', 'rules'),
            item('What should you do if an officer asks to see your licence, permit, or insurance?', 'Produce the documents when requested.', 'rules'),
            item('Can a novice driver drink any alcohol before driving?', 'No, novice drivers must have zero alcohol in their system.', 'rules'),
            item('When should an expired drivers licence be renewed?', 'Before you drive again.', 'rules'),
            item('What proof should be in the vehicle when you drive?', 'The vehicle permit and valid proof of insurance.', 'rules'),
            item('What is the safest rule about using a licence issued to someone else?', 'Never use someone elses licence.', 'rules'),
        ],
    ],
    [
        'template_key' => 'premium_3',
        'title' => 'Premium Practice Quiz 3',
        'items' => [
            item('What does a sign with a traffic light symbol on a yellow background warn about?', 'Traffic signals are ahead.', 'signs'),
            item('What does a sign with a side road joining from the right warn about?', 'A side road joins ahead.', 'signs'),
            item('What does a sign with two reverse curves warn about?', 'A winding section of road is ahead.', 'signs'),
            item('What does a sign with a truck descending a hill warn about?', 'A steep hill is ahead.', 'signs'),
            item('What does a checkerboard sign at the far side of a road warn about?', 'The road ends or changes direction sharply.', 'signs'),
            item('What does a sign with a bridge narrowing in the middle warn about?', 'A narrow bridge is ahead.', 'signs'),
            item('What does a sign with merging lanes warn about?', 'Traffic will merge into one lane ahead.', 'signs'),
            item('What does a sign with a divided highway symbol warn about?', 'A divided roadway begins or ends ahead.', 'signs'),
            item('What does a sign with falling rocks warn about?', 'Watch for rockfall in that area.', 'signs'),
            item('What does a sign with a snowmobile symbol on yellow mean?', 'Snowmobiles may cross the road ahead.', 'signs'),
            item('What does a sign with a farm tractor symbol warn about?', 'Farm machinery may be on or crossing the road.', 'signs'),
            item('What does a sign with children walking on yellow warn about?', 'Children may be crossing nearby.', 'signs'),
            item('What does a sign with a pedestrian symbol inside a diamond warn about?', 'Pedestrians may be crossing ahead.', 'signs'),
            item('What does a sign with a bicycle symbol on yellow warn about?', 'Cyclists may be on or crossing the road.', 'signs'),
            item('What does a sign with a traffic island arrow require?', 'Pass on the indicated side of the island.', 'signs'),
            item('What does a sign marked MAXIMUM with a number indicate?', 'The top legal speed limit for that road.', 'signs'),
            item('What does a sign showing pavement narrowing on both sides warn about?', 'The road narrows ahead.', 'signs'),
            item('What does a sign with a flag person warn about?', 'A traffic control person may stop or direct traffic ahead.', 'signs'),
            item('What does a sign with lane reduction graphics warn about?', 'One lane ends ahead.', 'signs'),
            item('What does a sign with a hump or bump symbol warn about?', 'An uneven road surface is ahead.', 'signs'),
        ],
    ],
    [
        'template_key' => 'premium_4',
        'title' => 'Premium Practice Quiz 4',
        'items' => [
            item('What does a sign that says ONE WAY with an arrow mean?', 'Traffic may travel only in the direction of the arrow.', 'signs'),
            item('What does a sign that says DO NOT ENTER mean?', 'You must not enter from that direction.', 'signs'),
            item('What does a no left turn sign mean?', 'Left turns are prohibited.', 'signs'),
            item('What does a no U-turn sign mean?', 'Turning around is not allowed there.', 'signs'),
            item('What does a sign with a bicycle inside a red slash mean?', 'Bicycles are not allowed.', 'signs'),
            item('What does a sign with a truck inside a red slash mean?', 'Trucks are prohibited.', 'signs'),
            item('What does a lane-control sign with straight arrow only mean?', 'You must continue straight from that lane.', 'signs'),
            item('What does a sign with a green P indicate?', 'Parking is permitted in the area shown.', 'signs'),
            item('What does a no standing sign mean?', 'You may stop only briefly to load or unload passengers.', 'signs'),
            item('What does a no stopping sign mean?', 'You may not stop your vehicle there except when required by traffic.', 'signs'),
            item('What does a turn lane sign with left arrow only mean?', 'That lane is reserved for left turns.', 'signs'),
            item('What does a sign with a black 50 inside a white rectangle mean?', 'The posted maximum speed is 50 km/h.', 'signs'),
            item('What does a school crossing sign in fluorescent yellow-green mean?', 'Slow down and watch for school crossing activity.', 'signs'),
            item('What does a sign with a wheelchair on blue commonly mark?', 'An accessible parking or access area.', 'signs'),
            item('What does a sign with a white arrow on blue beside a median mean?', 'Keep to the side shown by the arrow.', 'signs'),
            item('What does a sign showing a transit diamond lane mean?', 'The lane is reserved for eligible transit or HOV traffic.', 'signs'),
            item('What does a sign that says YIELD TO BUSES mean?', 'Give buses priority when they signal to leave a bus bay.', 'signs'),
            item('What does a sign that says NO EXIT mean?', 'The road does not lead through to another road.', 'signs'),
            item('What does a sign that says KEEP RIGHT EXCEPT TO PASS mean?', 'Use the right lane unless overtaking another vehicle.', 'signs'),
            item('What does a truck route sign indicate?', 'Large trucks should follow that signed route.', 'signs'),
        ],
    ],
    [
        'template_key' => 'premium_5',
        'title' => 'Premium Practice Quiz 5',
        'items' => [
            item('What should you do when meeting a large truck on a narrow road?', 'Keep well to the right and give it space.', 'rules'),
            item('What is the safest habit around a trucks blind spots?', 'Avoid staying where the truck driver cannot see you.', 'rules'),
            item('What should you do before opening a door on the traffic side of a parked car?', 'Check mirrors and blind spot for cyclists and traffic.', 'rules'),
            item('What should you do if a cyclist is riding near the curb ahead?', 'Pass only when you can leave enough room.', 'rules'),
            item('What should you do for pedestrians at a crossover?', 'Stop and let them cross fully before moving.', 'rules'),
            item('What should you do when an ambulance approaches from behind with lights and siren?', 'Pull right and stop until it passes.', 'rules'),
            item('What is safest when an animal suddenly appears on the road?', 'Brake firmly without swerving into another hazard.', 'rules'),
            item('What should you do if your headlights fail at night?', 'Turn on other lights, pull off safely, and stop.', 'rules'),
            item('What should you do if the road is covered with ice?', 'Reduce speed and increase following distance.', 'rules'),
            item('What should you do if visibility becomes poor in heavy snow?', 'Slow down and be prepared to stop.', 'rules'),
            item('What should you do before crossing several lanes to reach an exit?', 'Plan early and change lanes one at a time when safe.', 'rules'),
            item('What should you do if another driver tailgates you?', 'Keep calm and create space ahead or let them pass.', 'rules'),
            item('What should you do if a vehicle approaches with very bright headlights?', 'Look slightly to the right edge of your lane.', 'rules'),
            item('What should you do if your vehicle begins to hydroplane?', 'Ease off the gas and keep steering steady.', 'rules'),
            item('What should you do before reversing from a driveway onto a sidewalk?', 'Make sure the path is clear of pedestrians.', 'rules'),
            item('What should you do if a collision seems unavoidable?', 'Try to reduce speed as much as possible while maintaining control.', 'rules'),
            item('What should you do after a minor collision if the vehicles can be moved safely?', 'Move them out of traffic if possible and exchange information.', 'rules'),
            item('What is the best way to approach a crest of a hill?', 'Slow enough to stop if a hazard is just beyond it.', 'rules'),
            item('What should you do when driving beside a motorcycle?', 'Leave a full lane and avoid crowding it.', 'rules'),
            item('What should you do before merging back after passing?', 'Return only when you can see the passed vehicle clearly in your mirror.', 'rules'),
        ],
    ],
];

$quizDefinitions[] = [
    'template_key' => 'premium_6',
    'title' => 'Premium Practice Quiz 6',
    'items' => $quizDefinitions[0]['items'],
];

$quizDefinitions[] = [
    'template_key' => 'premium_7',
    'title' => 'Premium Practice Quiz 7',
    'items' => $quizDefinitions[1]['items'],
];

$quizDefinitions[] = [
    'template_key' => 'premium_8',
    'title' => 'Premium Practice Quiz 8',
    'items' => $quizDefinitions[2]['items'],
];

function uniqueItemPool(array $quizDefinitions, string $category): array
{
    $pool = [];
    $seen = [];

    foreach ($quizDefinitions as $definition) {
        foreach ($definition['items'] as $item) {
            if ($item['category'] !== $category || isset($seen[$item['prompt']])) {
                continue;
            }

            $pool[] = $item;
            $seen[$item['prompt']] = true;
        }
    }

    return $pool;
}

function pickItemSet(array $pool, int $start, int $target = 20): array
{
    if ($pool === []) {
        return [];
    }

    $items = [];
    $count = count($pool);

    for ($i = 0; $i < $target; $i++) {
        $items[] = $pool[($start + $i) % $count];
    }

    return $items;
}

$rulesPool = uniqueItemPool($quizDefinitions, 'rules');
$signsPool = uniqueItemPool($quizDefinitions, 'signs');
$templateDefinitions = ProvinceQuizTemplateService::templateDefinitions('Ontario');
$categoryOffsets = ['rules' => 0, 'signs' => 0];
$quizDefinitions = [];

foreach ($templateDefinitions as $templateKey => $meta) {
    $category = $meta['category'];
    $pool = $category === 'signs' ? $signsPool : $rulesPool;
    $items = pickItemSet($pool, $categoryOffsets[$category]);
    $categoryOffsets[$category] += 20;

    $quizDefinitions[] = [
        'template_key' => $templateKey,
        'title' => $meta['title'],
        'items' => $items,
    ];
}

$province = Province::where('slug', 'ontario')->firstOrFail();
$templates = app(ProvinceQuizTemplateService::class);
$templates->syncQuizzesForProvince($province);

/** @var Course $course */
$course = $templates->ensureCourse($province);
$course->update([
    'title' => 'Ontario G1 Original Practice Bank (2026)',
    'description' => 'Original Ontario-style G1 practice quizzes for 2026 study prep.',
    'is_free' => true,
]);

DB::transaction(function () use ($course, $quizDefinitions): void {
    $quizzes = Quiz::where('course_id', $course->id)->get()->keyBy('template_key');

    Question::where('course_id', $course->id)->delete();

    foreach ($quizDefinitions as $definition) {
        /** @var Quiz $quiz */
        $quiz = $quizzes[$definition['template_key']];
        $quiz->update([
            'title' => $definition['title'],
            'question_target' => 20,
            'time_limit' => 6,
            'passing_score' => 80,
            'duration_seconds' => 360,
        ]);

        $rows = buildRows($definition['items'], $quiz->id, $course->id);
        foreach ($rows as $row) {
            Question::updateOrCreate(
                [
                    'quiz_id' => $quiz->id,
                    'course_id' => $course->id,
                    'question' => $row['question'],
                ],
                // We exclude 'image' from the update to preserve any manually uploaded images
                // and only set other fields.
                array_diff_key($row, ['image' => null, 'created_at' => null])
            );
        }
    }
});

$summary = Quiz::where('course_id', $course->id)
    ->orderBy('id')
    ->get()
    ->map(fn (Quiz $quiz) => [
        'title' => $quiz->title,
        'access_level' => $quiz->access_level,
        'questions_count' => $quiz->questions()->count(),
    ]);

echo json_encode([
    'course' => $course->title,
    'total_questions' => Question::where('course_id', $course->id)->count(),
    'quizzes' => $summary,
], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), PHP_EOL;
