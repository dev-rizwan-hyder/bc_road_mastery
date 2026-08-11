<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Province;
use App\Models\Quiz;
use App\Models\Question;
use Illuminate\Database\Seeder;

class BcFullKnowledgeTestSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $province = Province::where('slug', 'british-columbia')->first();
        if (!$province) {
            return;
        }

        $course = Course::firstOrCreate(
            ['province_id' => $province->id],
            [
                'title' => "British Columbia Driver Practice",
                'description' => "Official practice quizzes for British Columbia.",
                'is_free' => true,
            ]
        );

        $rulesQuizzes = [
            'free_1',
            'free_2',
            'premium_1',
            'premium_2',
            'premium_3',
            'premium_4',
            'premium_5',
            'premium_6',
            'premium_7',
            'premium_8',
        ];

        $pool = self::getQuestionsPool();
        $chunks = array_chunk($pool, 20);

        foreach ($rulesQuizzes as $index => $templateKey) {
            $quiz = Quiz::updateOrCreate(
                [
                    'course_id' => $course->id,
                    'template_key' => $templateKey,
                ],
                [
                    'title' => "British Columbia Rules Practice - " . ($templateKey === 'free_1' ? 'Free 1' : ($templateKey === 'free_2' ? 'Free 2' : 'Premium ' . ($index - 1))),
                    'access_level' => str_starts_with($templateKey, 'free_') ? 'free' : 'premium',
                    'time_limit' => 6,
                    'passing_score' => 80,
                    'duration_seconds' => 360,
                    'question_target' => 20,
                ]
            );

            // Delete existing questions to avoid duplication
            $quiz->questions()->delete();

            $chunk = $chunks[$index];
            foreach ($chunk as $q) {
                Question::create([
                    'quiz_id' => $quiz->id,
                    'course_id' => $course->id,
                    'question' => $q['question'],
                    'option_a' => $q['answers']['A'],
                    'option_b' => $q['answers']['B'],
                    'option_c' => $q['answers']['C'],
                    'option_d' => $q['answers']['D'],
                    'correct_option' => $q['correct'],
                    'category' => 'rules',
                    'time_seconds' => 20,
                ]);
            }
        }
    }

    /**
     * Get the questions pool for British Columbia.
     * Generates exactly 200 questions, repeating from 1 once unique list is exhausted.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function getQuestionsPool(): array
    {
        $questions = [
            [
                'question' => 'When pulling away from the curb, you should:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Shoulder check, then pull out when safe.',
                    'B' => 'Check your rear-view mirror, then pull out when safe.',
                    'C' => 'Signal, shoulder check, then pull out when safe.',
                    'D' => 'Signal, check your rear-view mirror, then pull out when safe.',
                ]
            ],
            [
                'question' => 'Where should you position your hands on the steering wheel?',
                'correct' => 'B',
                'answers' => [
                    'A' => 'Left hand at 11 o\'clock and right hand at 1 o\'clock.',
                    'B' => 'Left hand at 9 o\'clock and right hand at 3 o\'clock.',
                    'C' => 'Left hand at 10 o\'clock and right hand at 2 o\'clock.',
                    'D' => 'B. and C. are both correct.',
                ]
            ],
            [
                'question' => 'As you are driving, you should:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Keep to the right-hand side of the lane.',
                    'B' => 'Keep to the left-hand side of the lane.',
                    'C' => 'Keep to the center of the lane.',
                    'D' => 'It depends on which lane you are in and the hazards that are around you.',
                ]
            ],
            [
                'question' => 'If you are going into a curve too quickly, you should:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Slam on your brakes.',
                    'B' => 'Pump the brakes, gradually slowing down until you can stop.',
                    'C' => 'Pull the emergency brake and steer into the curve.',
                    'D' => 'Ease off the accelerator, then speed up slightly as you regain traction.',
                ]
            ],
            [
                'question' => 'At what minimum distance away from railroad tracks should you stop?',
                'correct' => 'B',
                'answers' => [
                    'A' => '6 metres from the nearest rail.',
                    'B' => '5 metres from the nearest rail.',
                    'C' => '10 metres from the nearest rail.',
                    'D' => '3 metres from the nearest rail.',
                ]
            ],
            [
                'question' => 'When driving behind a slow-moving truck going up a hill you should:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Check for approaching cars and pass in the oncoming lane when it is safe.',
                    'B' => 'Pass on the shoulder of the road.',
                    'C' => 'Honk so that the driver knows you are there and can pull over for you.',
                    'D' => 'Be patient and try to let your road rage subside.',
                ]
            ],
            [
                'question' => 'When approaching a stop sign where there is no stop line, sidewalk or crosswalk you should:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Stop 3 metres back from the intersection and inch up slowly.',
                    'B' => 'Slow down and proceed with caution.',
                    'C' => 'Stop just before you enter the intersection.',
                    'D' => 'Stop only if pedestrians are waiting to cross.',
                ]
            ],
            [
                'question' => 'When you see a potential hazard ahead, it makes sense to:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Pull over until the hazard is gone.',
                    'B' => 'Slow down.',
                    'C' => 'Take your foot off the accelerator and rest it on the brake pedal.',
                    'D' => 'b. and c. are correct.',
                ]
            ],
            [
                'question' => 'When approaching a railway crossing you should:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Watch for warning lights that indicate an approaching train.',
                    'B' => 'Watch for motorcycle riders and cyclists who may slip on the wet tracks.',
                    'C' => 'Realize that trains always have the right of way.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'How far away from a fire hydrant are you required to park?',
                'correct' => 'C',
                'answers' => [
                    'A' => '10 metres.',
                    'B' => '6 metres.',
                    'C' => '5 metres.',
                    'D' => '3 metres.',
                ]
            ],
            [
                'question' => 'How far away from a stop sign, traffic control signal or crosswalk are you required to park?',
                'correct' => 'B',
                'answers' => [
                    'A' => '10 metres.',
                    'B' => '6 metres.',
                    'C' => '5 metres.',
                    'D' => '3 metres.',
                ]
            ],
            [
                'question' => 'It is illegal to park:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'On a sidewalk.',
                    'B' => 'On a bridge or in a tunnel.',
                    'C' => 'In a bicycle lane.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'When parallel parking, you must be within how many centimeters from the curb?',
                'correct' => 'B',
                'answers' => [
                    'A' => '50 cm.',
                    'B' => '30 cm.',
                    'C' => '5 cm.',
                    'D' => 'It doesn\'t matter.',
                ]
            ],
            [
                'question' => 'When backing up you should:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Do a 360-degree vision check before you begin.',
                    'B' => 'Turn your body to look out the rear window.',
                    'C' => 'Be especially careful when backing out of a driveway.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'When is it a good idea to use hand signals in addition to a turn signal?',
                'correct' => 'C',
                'answers' => [
                    'A' => 'When changing lanes.',
                    'B' => 'When turning a corner.',
                    'C' => 'When pulling out from a line of parked vehicles.',
                    'D' => 'When stopping.',
                ]
            ],
            [
                'question' => 'When should you use your car\'s signals?',
                'correct' => 'D',
                'answers' => [
                    'A' => 'When changing lanes.',
                    'B' => 'When turning a corner.',
                    'C' => 'When pulling out from a line of parked vehicles.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'A sign depicting a green circle with a straight arrow pointing upwards inside it means:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Straight road ahead.',
                    'B' => 'One lane ahead.',
                    'C' => 'No turns - through only.',
                    'D' => 'a. and c. are correct.',
                ]
            ],
            [
                'question' => 'A black sign depicting a white arrow that curves to the left means:',
                'correct' => 'B',
                'answers' => [
                    'A' => 'The road curves to the left ahead.',
                    'B' => 'Cars in this lane must turn left.',
                    'C' => 'Left turns are prohibited.',
                    'D' => 'Parking is to the left.',
                ]
            ],
            [
                'question' => 'When arriving at an uncontrolled intersection or four-way-stop at the same time as another car, which car should proceed first?',
                'correct' => 'A',
                'answers' => [
                    'A' => 'The car farthest to the right.',
                    'B' => 'The car farthest to the left.',
                    'C' => 'Whichever car is fastest.',
                    'D' => 'The car with the meanest-looking driver.',
                ]
            ],
            [
                'question' => 'If you are turning left at an uncontrolled intersection or four-way-stop you should:',
                'correct' => 'B',
                'answers' => [
                    'A' => 'Proceed immediately you have the right of way.',
                    'B' => 'Yield to approaching cars.',
                    'C' => 'Keep going straight - left turns are prohibited at these intersections.',
                    'D' => 'Wait for another driver to flag you through.',
                ]
            ],
            [
                'question' => 'At uncontrolled intersections you should always:',
                'correct' => 'B',
                'answers' => [
                    'A' => 'Come to a complete stop, make sure it is safe and proceed with caution.',
                    'B' => 'Slow down, make sure it is safe and proceed with caution.',
                    'C' => 'Stop well before the intersection and inch out slowly.',
                    'D' => 'Speed right on through.',
                ]
            ],
            [
                'question' => 'It is against the law to follow an emergency vehicle more closely than:',
                'correct' => 'C',
                'answers' => [
                    'A' => '50 metres.',
                    'B' => '100 metres.',
                    'C' => '150 metres.',
                    'D' => '200 metres.',
                ]
            ],
            [
                'question' => 'If a vehicle ahead of you is stopped at a crosswalk on a multi-lane road you should:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Pass the vehicle on the right only.',
                    'B' => 'Pass the vehicle on the left only.',
                    'C' => 'Stop before passing this vehicle and make sure there are no pedestrians.',
                    'D' => 'Honk to encourage the vehicle\'s driver to get going.',
                ]
            ],
            [
                'question' => 'When should you slow down to 30 km/h near a playground?',
                'correct' => 'D',
                'answers' => [
                    'A' => 'As soon as you notice that you are near a playground.',
                    'B' => 'When you see the playground sign.',
                    'C' => 'When you see the playground sign accompanied by a 30 km/h speed limit.',
                    'D' => 'From dawn to dusk when you see the playground sign accompanied by a 30 km/h speed limit.',
                ]
            ],
            [
                'question' => 'A sign indicating that school children may be present and that is accompanied by a 30 km/h speed limit means you must slow down to 30 km/h at which times?',
                'correct' => 'C',
                'answers' => [
                    'A' => 'All the time.',
                    'B' => 'During daylight hours.',
                    'C' => 'Between 8 AM and 5 PM on school days.',
                    'D' => 'Between 8 AM and 5 PM Monday to Friday.',
                ]
            ],
            [
                'question' => 'Why is it necessary to shoulder-check when changing lanes?',
                'correct' => 'B',
                'answers' => [
                    'A' => 'Just to be extra-cautious.',
                    'B' => 'No matter how you adjust your mirrors, you will always have blind spots.',
                    'C' => 'It stretches out your neck while driving.',
                    'D' => 'It gives you an excuse to check out the people in the next car.',
                ]
            ],
            [
                'question' => 'When can you make a right turn at a red light?',
                'correct' => 'D',
                'answers' => [
                    'A' => 'After slowing down to check for oncoming traffic.',
                    'B' => 'After coming to a complete stop and yielding to both traffic and pedestrians.',
                    'C' => 'Anytime there are no signs prohibiting a right turn on a red light.',
                    'D' => 'b. and c. are correct.',
                ]
            ],
            [
                'question' => 'When can you make a left turn at a red light?',
                'correct' => 'B',
                'answers' => [
                    'A' => 'Never.',
                    'B' => 'When turning from a one-way street onto another one-way street.',
                    'C' => 'When turning from a two-way street onto a one-way street.',
                    'D' => 'b. and c. are correct.',
                ]
            ],
            [
                'question' => 'When changing lanes you should:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Signal and then proceed.',
                    'B' => 'Check your mirrors and your blind spot and then proceed.',
                    'C' => 'Check your mirrors, signal, check your blind spot and then proceed.',
                    'D' => 'Check your mirrors, signal and then proceed.',
                ]
            ],
            [
                'question' => 'A two-way left turn lane in the center of the road means:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'You can turn left or right from this lane.',
                    'B' => 'You can pass other cars in this lane.',
                    'C' => 'Cars traveling in both directions can turn left from this lane.',
                    'D' => 'You can park in this lane.',
                ]
            ],
            [
                'question' => 'A flashing red light means:',
                'correct' => 'B',
                'answers' => [
                    'A' => 'Stop, and wait for the light to turn green.',
                    'B' => 'Stop, and proceed when it is safe to do so.',
                    'C' => 'Slow down to check for oncoming traffic and proceed when it is safe.',
                    'D' => 'The flashing red light simply indicates an uncontrolled intersection.',
                ]
            ],
            [
                'question' => 'A flashing green light means:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'This is a pedestrian-controlled traffic light.',
                    'B' => 'You can continue through the intersection as long as it\'s clear.',
                    'C' => 'This light simply warns you that you are entering an intersection.',
                    'D' => 'a. and b. are correct.',
                ]
            ],
            [
                'question' => 'A light with a steady green arrow pointing either left or right means:',
                'correct' => 'A',
                'answers' => [
                    'A' => 'You may turn in the direction of the arrow if the intersection is clear.',
                    'B' => 'You must check for oncoming traffic before turning.',
                    'C' => 'Stop and proceed in the direction of the arrow with caution.',
                    'D' => 'Drive straight through the intersection.',
                ]
            ],
            [
                'question' => 'A light with a steady red cross above a lane of traffic means:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Proceed with caution.',
                    'B' => 'Begin moving out of this lane and into a lane with a steady green arrow.',
                    'C' => 'You cannot drive in this lane.',
                    'D' => 'Bus lane only.',
                ]
            ],
            [
                'question' => 'A large diamond painted on the road in a particular lane means:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Bus lane only.',
                    'B' => 'You cannot drive in this lane.',
                    'C' => 'Reserved for buses and High Occupancy Vehicles (HOVs).',
                    'D' => 'Crosswalk.',
                ]
            ],
            [
                'question' => 'When are you permitted to pass in the oncoming lane?',
                'correct' => 'B',
                'answers' => [
                    'A' => 'When there is a yellow double solid line in the center of the road.',
                    'B' => 'When there is a broken yellow line in the center of the road and it is safe to pass.',
                    'C' => 'When there is a broken white line in the center of the road.',
                    'D' => 'You should never pass in the oncoming lane.',
                ]
            ],
            [
                'question' => 'A U-turn is not permitted:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'On a curve.',
                    'B' => 'Near or at the crest of a hill.',
                    'C' => 'Where a sign prohibits a U-turn.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'You should never pass in the oncoming lane in which circumstances?',
                'correct' => 'D',
                'answers' => [
                    'A' => 'On a curve.',
                    'B' => 'Near or at the crest of a hill.',
                    'C' => 'In an intersection.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'You may pass on the right when:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'You are on a two or more-laned roadway.',
                    'B' => 'A driver ahead of you is turning left, and it is safe to go around.',
                    'C' => 'There is a paved shoulder.',
                    'D' => 'a. and b. are correct.',
                ]
            ],
            [
                'question' => 'When a school bus displays flashing red lights:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'You can pass on the left, as long as the bus is parked.',
                    'B' => 'You must stop if you are behind the bus, but you can continue if you are approaching from opposite direction.',
                    'C' => 'You cannot pass the bus in either direction.',
                    'D' => 'You should slow down to the school zone speed limit.',
                ]
            ],
            [
                'question' => 'Unless signs tell you otherwise, the speed limit in cities and towns is:',
                'correct' => 'C',
                'answers' => [
                    'A' => '80 km/h',
                    'B' => '30 km/h',
                    'C' => '50 km/h',
                    'D' => '60 km/h',
                ]
            ],
            [
                'question' => 'When driving in ideal conditions, how far should your car be from the car in front of you?',
                'correct' => 'A',
                'answers' => [
                    'A' => '2 seconds behind.',
                    'B' => '3 seconds behind.',
                    'C' => '4 seconds behind.',
                    'D' => 'In ideal conditions, it doesn\'t matter.',
                ]
            ],
            [
                'question' => 'Distances between cities are always shown in:',
                'correct' => 'B',
                'answers' => [
                    'A' => 'Miles.',
                    'B' => 'Kilometres.',
                    'C' => 'Hours, or the amount of time it will take.',
                    'D' => 'Metres.',
                ]
            ],
            [
                'question' => 'When entering a freeway you should always:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Slow down and proceed when it is safe.',
                    'B' => 'Stop and make sure there is no traffic approaching.',
                    'C' => 'Signal, accelerate to the same speed as the freeway traffic and merge smoothly.',
                    'D' => 'Go as fast as you can and swing abruptly into traffic.',
                ]
            ],
            [
                'question' => 'What is the minimum following distance you should leave between your vehicle and a motorcycle in front of you?',
                'correct' => 'B',
                'answers' => [
                    'A' => '2 seconds.',
                    'B' => '3 seconds.',
                    'C' => '4 seconds.',
                    'D' => '5 seconds.',
                ]
            ],
            [
                'question' => 'When you are on the freeway and you are approaching a freeway entrance where cars are attempting to merge, you should:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Ignore them.',
                    'B' => 'Move into the lane on your left if you can.',
                    'C' => 'Slow down or speed up slightly to let them in.',
                    'D' => 'b. and c. are correct.',
                ]
            ],
            [
                'question' => 'If your car breaks down on the freeway, you should:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Pull over to the far right and walk to the next exit.',
                    'B' => 'Put on your emergency flashers, pull over to the far right and walk.',
                    'C' => 'Signal, pull off the road when safe, turn on your hazard lights, and stay with your vehicle.',
                    'D' => 'Stop wherever you are and go for help.',
                ]
            ],
            [
                'question' => 'When sharing the road with a motorcycle:',
                'correct' => 'B',
                'answers' => [
                    'A' => 'You have plenty of room to drive beside it in the same lane.',
                    'B' => 'You should stay well behind it and pass just as you would with another car.',
                    'C' => 'You can drive close behind it.',
                    'D' => 'a. and c. are correct.',
                ]
            ],
            [
                'question' => 'It is important to stay well behind large trucks and buses, and out of their blind spots because:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'You may not be visible to the driver if you follow too closely.',
                    'B' => 'You will not be able to see very well if you follow too closely.',
                    'C' => 'You could get crushed between one of these vehicles and the curb.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'When driving at night with your high beams on, how close are you allowed to be to another car before you dim your headlights?',
                'correct' => 'C',
                'answers' => [
                    'A' => '50 metres.',
                    'B' => '100 metres.',
                    'C' => '150 metres.',
                    'D' => '200 metres.',
                ]
            ],
            [
                'question' => 'During which times are you required to use your headlights?',
                'correct' => 'D',
                'answers' => [
                    'A' => 'All the time.',
                    'B' => 'Between 30 minutes after sunset and 30 minutes before sunrise.',
                    'C' => 'Whenever you cannot see 150 metres ahead.',
                    'D' => 'b. and c. are correct.',
                ]
            ],
            [
                'question' => 'To help prevent collision with an animal you should:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Scan the sides of the roadway ahead for animals.',
                    'B' => 'Watch for animal crossing signs.',
                    'C' => 'Be extra cautious at dusk and dawn.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'On wet roads you should be prepared to deal with:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Hydroplaning.',
                    'B' => 'Loss of traction.',
                    'C' => 'Poor visibility.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'If you begin to skid on black ice, what is the safest thing to do?',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Accelerate and steer in the direction you want to go.',
                    'B' => 'Brake and steer in the direction you want to go.',
                    'C' => 'Ease off the accelerator and steer to the side of the road.',
                    'D' => 'Ease off the accelerator and steer smoothly in the direction you want to go.',
                ]
            ],
            [
                'question' => 'When traveling in B.C. in the winter, it is a good idea to:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Carry a shovel, sand or salt, and warning flares.',
                    'B' => 'Use tires suitable for winter conditions and carry chains.',
                    'C' => 'Make sure that snow and frost are removed from all your windows.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'The best reason for not using a cellphone while driving is:',
                'correct' => 'A',
                'answers' => [
                    'A' => 'Your ability to see and hear hazards may be reduced.',
                    'B' => 'Your car battery may wear down.',
                    'C' => 'The reception may not be clear.',
                    'D' => 'It may be difficult to hold on to the phone.',
                ]
            ],
            [
                'question' => 'If your gas pedal sticks and you cannot pull it up with your shoe you should:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Slam on the brakes.',
                    'B' => 'Pull up your emergency brake.',
                    'C' => 'Apply the brakes, look for an escape path, put the car in neutral and follow escape path.',
                    'D' => 'Keep driving until you run out of gas.',
                ]
            ],
            [
                'question' => 'If your tire blows while driving you should:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Slam on the brakes, hold the wheel firmly, and pull over.',
                    'B' => 'Drive as fast as you can to the nearest service station.',
                    'C' => 'Ease off the gas pedal, hold the wheel firmly, gently press on the brakes and steer in the direction you want to go.',
                    'D' => 'Stop immediately so that you don\'t ruin your tires.',
                ]
            ],
            [
                'question' => 'If your brakes fail you should:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Keep driving until you run out of gas.',
                    'B' => 'Pull rapidly on the parking brake.',
                    'C' => 'Pump the brakes rapidly, shift into a lower gear, pull gently on parking brake and honk.',
                    'D' => 'Keep your hand on the horn so everyone gets out of the way.',
                ]
            ],
            [
                'question' => 'If you are faced with an inevitable collision you should:',
                'correct' => 'A',
                'answers' => [
                    'A' => 'Slow down as much as possible and steer for something that will cushion your car.',
                    'B' => 'Take your hands off the wheel and cover your head.',
                    'C' => 'Leap from the car if you can.',
                    'D' => 'Hit the brakes - hard.',
                ]
            ],
            [
                'question' => 'If your hood flies up while you are driving you should:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Stop wherever you are.',
                    'B' => 'Try to look through the crack below the hood or open your window.',
                    'C' => 'Slow down, turn on the hazard lights and steer over to the side.',
                    'D' => 'b. and c. are correct.',
                ]
            ],
            [
                'question' => 'If your engine fails while you are driving you should:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Signal and steer to the edge of the road.',
                    'B' => 'Turn on your hazard lights.',
                    'C' => 'Stay with your vehicle.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'You must report an accident to the police in what circumstances?',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Always.',
                    'B' => 'If the estimated damage is over $1000.',
                    'C' => 'If someone has been hurt or killed.',
                    'D' => 'b. and c. are correct.',
                ]
            ],
            [
                'question' => 'If you are in an accident you must:',
                'correct' => 'A',
                'answers' => [
                    'A' => 'Stop to give assistance and to give your name and insurance information.',
                    'B' => 'Stop only if the accident is serious.',
                    'C' => 'Stop only to check whether damage has occurred.',
                    'D' => 'Stop to give assistance only if someone is injured.',
                ]
            ],
            [
                'question' => 'If you witness a crash you can offer assistance by:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'Making sure your vehicle is parked away from the crash.',
                    'B' => 'Calling for emergency services if necessary.',
                    'C' => 'Staying with injured people until help arrives.',
                    'D' => 'All of the above.',
                ]
            ],
            [
                'question' => 'A standard sign depicting a black pedestrian inside an orange/yellow background layout indicates:',
                'correct' => 'B',
                'answers' => [
                    'A' => 'Pedestrian crosswalk ahead.',
                    'B' => 'Watch for pedestrians on or near the road.',
                    'C' => 'Pedestrians only.',
                    'D' => 'School crosswalk ahead.',
                ]
            ],
            [
                'question' => 'A sign with a white background and a red circle containing a crossed black right-pointing arrow means:',
                'correct' => 'B',
                'answers' => [
                    'A' => 'No left turn.',
                    'B' => 'No right turn.',
                    'C' => 'Keep to the left.',
                    'D' => 'No turning.',
                ]
            ],
            [
                'question' => 'A standard "Do Not Enter" traffic regulatory sign means:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'No through road.',
                    'B' => 'Yield to oncoming traffic.',
                    'C' => 'Do not enter.',
                    'D' => 'One way only.',
                ]
            ],
            [
                'question' => 'A warning sign depicting a car making a squiggly skid track layout means:',
                'correct' => 'C',
                'answers' => [
                    'A' => 'Use your headlights.',
                    'B' => 'Winding road ahead.',
                    'C' => 'Road may be slippery ahead.',
                    'D' => 'Curve ahead.',
                ]
            ],
            [
                'question' => 'Before leaving your car parked on a downgrade, you should:',
                'correct' => 'A',
                'answers' => [
                    'A' => 'Turn your front wheels to the right and set your parking brake.',
                    'B' => 'Turn your front wheels to the left and set your parking brake.',
                    'C' => 'Leave your wheel parallel to the curb and set your parking brake.',
                    'D' => 'Set your parking brake only.',
                ]
            ],
            [
                'question' => 'Cruise control should never be used:',
                'correct' => 'D',
                'answers' => [
                    'A' => 'On wet, slippery, snowy or icy surfaces.',
                    'B' => 'Under ideal highway driving conditions.',
                    'C' => 'When you are tired.',
                    'D' => 'A and C are correct.',
                ]
            ]
        ];

        // Pad to exactly 200 questions by repeating the array elements
        $padded = [];
        $count = count($questions);
        for ($i = 0; $i < 200; $i++) {
            $padded[] = $questions[$i % $count];
        }

        return $padded;
    }
}
