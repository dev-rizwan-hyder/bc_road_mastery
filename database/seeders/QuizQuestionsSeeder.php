<?php

namespace Database\Seeders;

use App\Models\Question;
use App\Models\Quiz;
use App\Services\ProvinceQuizTemplateService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Populates all quizzes with questions.
 * Each template quiz gets exactly 20 questions from its configured category.
 */
class QuizQuestionsSeeder extends Seeder
{
    public function run(): void
    {
        $rulesPool = $this->rulesQuestions();
        $signImages = Storage::disk('public')->files('questions');
        $signsPool = $this->signsQuestions($signImages);

        $quizzes = Quiz::all();

        if ($quizzes->isEmpty()) {
            $this->command->warn('No quizzes found. Run ProvinceSeeder and visit a province page first.');
            return;
        }

        $inserted = 0;
        $reseeded = 0;

        foreach ($quizzes as $quiz) {
            $targetCategory = ProvinceQuizTemplateService::templateCategory($quiz->template_key);

            if (! $targetCategory) {
                continue;
            }

            if (! $this->needsReseed($quiz, $targetCategory)) {
                continue;
            }

            $course = $quiz->course;
            $province = $course ? $course->province : null;
            if ($province && $province->code === 'BC' && $targetCategory === 'rules') {
                $rulesQuizzes = [
                    'free_1', 'free_2', 'premium_1', 'premium_2', 'premium_3',
                    'premium_4', 'premium_5', 'premium_6', 'premium_7', 'premium_8'
                ];
                $index = array_search($quiz->template_key, $rulesQuizzes);
                if ($index !== false) {
                    $bcPool = BcFullKnowledgeTestSeeder::getQuestionsPool();
                    $selected = array_slice($bcPool, $index * 20, 20);
                } else {
                    $selected = [];
                }
            } else {
                $pool = $targetCategory === 'signs' ? $signsPool : $rulesPool;
                $selected = $this->selectQuestions($pool, $quiz->template_key, 20);
            }

            DB::transaction(function () use ($quiz, $targetCategory, $selected): void {
                $quiz->questions()->delete();

                foreach ($selected as $q) {
                    Question::create([
                        'quiz_id'        => $quiz->id,
                        'course_id'      => $quiz->course_id,
                        'question'       => $q['question'],
                        'image'          => $q['image'] ?? null,
                        'option_a'       => $q['answers']['A'],
                        'option_b'       => $q['answers']['B'],
                        'option_c'       => $q['answers']['C'],
                        'option_d'       => $q['answers']['D'],
                        'correct_option' => $q['correct'],
                        'category'       => $targetCategory,
                        'time_seconds'   => 20,
                        'explanation'    => $q['explanation'] ?? null,
                    ]);
                }
            });

            $inserted += count($selected);
            $reseeded++;
        }

        if ($this->command) {
            $this->command->info("Inserted {$inserted} questions across {$reseeded} reseeded quizzes.");
        }
    }

    private function needsReseed(Quiz $quiz, string $targetCategory): bool
    {
        $total = $quiz->questions()->count();
        $matching = $quiz->questions()->where('category', $targetCategory)->count();

        return $total !== 20 || $matching !== 20;
    }

    /**
     * @param  array<int, array<string, mixed>>  $pool
     * @return array<int, array<string, mixed>>
     */
    private function selectQuestions(array $pool, ?string $templateKey, int $target): array
    {
        if ($pool === []) {
            return [];
        }

        $start = ((int) sprintf('%u', crc32((string) $templateKey))) % count($pool);
        $selected = [];

        for ($i = 0; $i < $target; $i++) {
            $selected[] = $pool[($start + $i) % count($pool)];
        }

        return $selected;
    }

    private function rulesQuestions(): array
    {
        return [
            [
                'question' => 'What is the maximum speed limit on a provincial highway unless otherwise posted?',
                'correct' => 'B',
                'image' => null,
                'answers' => ['A' => '90 km/h', 'B' => '100 km/h', 'C' => '110 km/h', 'D' => '80 km/h'],
            ],
            [
                'question' => 'What is the default speed limit in a residential area unless otherwise posted?',
                'correct' => 'A',
                'answers' => ['A' => '50 km/h', 'B' => '60 km/h', 'C' => '40 km/h', 'D' => '70 km/h'],
            ],
            [
                'question' => 'What must a driver do when approaching a school bus with flashing red lights?',
                'correct' => 'C',
                'answers' => ['A' => 'Slow to 20 km/h', 'B' => 'Honk and pass carefully', 'C' => 'Stop and remain stopped until lights stop flashing', 'D' => 'Stop only if children are visible'],
            ],
            [
                'question' => 'What does a solid yellow centre line on the road mean?',
                'correct' => 'D',
                'answers' => ['A' => 'Passing is allowed', 'B' => 'Road ends ahead', 'C' => 'Lane merges', 'D' => 'No passing in that direction'],
            ],
            [
                'question' => 'When must you use your headlights?',
                'correct' => 'B',
                'answers' => ['A' => 'Only at night', 'B' => 'From 1/2 hour after sunset to 1/2 hour before sunrise', 'C' => 'Only in rain', 'D' => 'Only when visibility is under 50 metres'],
            ],
            [
                'question' => 'How far from a fire hydrant must you park?',
                'correct' => 'A',
                'answers' => ['A' => '3 metres', 'B' => '5 metres', 'C' => '10 metres', 'D' => '1 metre'],
            ],
            [
                'question' => 'What should you do if your vehicle starts to skid?',
                'correct' => 'C',
                'answers' => ['A' => 'Brake hard', 'B' => 'Turn away from the skid', 'C' => 'Steer in the direction of the skid', 'D' => 'Accelerate gently'],
            ],
            [
                'question' => 'When following another vehicle at night, when should you switch from high beams to low beams?',
                'correct' => 'B',
                'answers' => ['A' => 'Never — always use high beams at night', 'B' => 'When within 60 metres of an oncoming vehicle or following within 60 metres', 'C' => 'Only in fog', 'D' => 'When within 200 metres'],
            ],
            [
                'question' => 'What is the blood alcohol concentration (BAC) limit for a fully licensed driver?',
                'correct' => 'D',
                'answers' => ['A' => '0.05%', 'B' => '0.10%', 'C' => '0.00%', 'D' => '0.08%'],
            ],
            [
                'question' => 'How many metres before a turn must you signal?',
                'correct' => 'A',
                'answers' => ['A' => '30 metres', 'B' => '10 metres', 'C' => '50 metres', 'D' => '20 metres'],
            ],
            [
                'question' => 'What does a flashing green light at a pedestrian crossover mean?',
                'correct' => 'C',
                'answers' => ['A' => 'Speed up before pedestrians arrive', 'B' => 'Pedestrians may cross immediately', 'C' => 'A pedestrian has activated the signal — prepare to stop', 'D' => 'Intersection is closed'],
            ],
            [
                'question' => 'When are you required to yield to a pedestrian?',
                'correct' => 'B',
                'answers' => ['A' => 'Only when the pedestrian has the walk signal', 'B' => 'At all crosswalks and intersections', 'C' => 'Only at marked crosswalks', 'D' => 'Only when a school crossing guard is present'],
            ],
            [
                'question' => 'What is the proper following distance in good weather conditions?',
                'correct' => 'A',
                'answers' => ['A' => '2–3 seconds', 'B' => '1 second', 'C' => '5 seconds', 'D' => '10 seconds'],
            ],
            [
                'question' => 'What must you do before changing lanes on a highway?',
                'correct' => 'D',
                'answers' => ['A' => 'Only signal', 'B' => 'Only check mirrors', 'C' => 'Speed up first', 'D' => 'Signal, check mirrors, and check your blind spot'],
            ],
            [
                'question' => 'Who has the right-of-way at an uncontrolled intersection?',
                'correct' => 'B',
                'answers' => ['A' => 'The larger vehicle', 'B' => 'The vehicle that arrived first; if simultaneous, the vehicle on the right', 'C' => 'The vehicle going straight', 'D' => 'The vehicle turning left'],
            ],
            [
                'question' => 'What is the minimum age to apply for a G1 licence in Ontario?',
                'correct' => 'C',
                'answers' => ['A' => '17', 'B' => '15', 'C' => '16', 'D' => '18'],
            ],
            [
                'question' => 'When parking on a hill facing uphill with a curb, which way should you turn your wheels?',
                'correct' => 'A',
                'answers' => ['A' => 'Away from the curb', 'B' => 'Toward the curb', 'C' => 'Straight', 'D' => 'Direction does not matter'],
            ],
            [
                'question' => 'What does a double solid white line between lanes indicate?',
                'correct' => 'D',
                'answers' => ['A' => 'You may cross to pass a slow vehicle', 'B' => 'HOV lane ahead', 'C' => 'Bike lane boundary', 'D' => 'Lane changing is prohibited'],
            ],
            [
                'question' => 'How long must a G1 driver wait before taking the G2 road test?',
                'correct' => 'B',
                'answers' => ['A' => '6 months', 'B' => '12 months (or 8 months with an approved course)', 'C' => '3 months', 'D' => '18 months'],
            ],
            [
                'question' => 'What must you do when an emergency vehicle with lights and siren approaches?',
                'correct' => 'C',
                'answers' => ['A' => 'Speed up to clear the intersection', 'B' => 'Stop in the nearest lane', 'C' => 'Pull over to the right and stop', 'D' => 'Slow down but continue driving'],
            ],
            [
                'question' => 'What is the fine for failing to stop at a school bus with flashing red lights?',
                'correct' => 'A',
                'answers' => ['A' => '$400–$2,000 for a first offence', 'B' => '$100', 'C' => '$50', 'D' => '$200–$500'],
            ],
            [
                'question' => 'When is it legal to pass on the right?',
                'correct' => 'D',
                'answers' => ['A' => 'Never', 'B' => 'Only on highways', 'C' => 'Whenever the left lane is busy', 'D' => 'When the vehicle ahead is turning left and there is a clear lane to the right'],
            ],
            [
                'question' => 'What does a green arrow traffic signal mean?',
                'correct' => 'B',
                'answers' => ['A' => 'Proceed only if the intersection is clear', 'B' => 'You may move in the direction of the arrow; oncoming traffic is stopped', 'C' => 'Yield to oncoming traffic then turn', 'D' => 'Turn only if no pedestrians present'],
            ],
            [
                'question' => 'What is the speed limit within 150 metres of a school on a school day?',
                'correct' => 'C',
                'answers' => ['A' => '30 km/h', 'B' => '25 km/h', 'C' => '40 km/h', 'D' => '50 km/h'],
            ],
            [
                'question' => 'What should you do if you miss your exit on a highway?',
                'correct' => 'A',
                'answers' => ['A' => 'Continue to the next exit', 'B' => 'Reverse along the shoulder', 'C' => 'Stop and wait for traffic to clear', 'D' => 'Make a U-turn'],
            ],
        ];
    }

    private function signsQuestions(array $signImages): array
    {
        $questions = [
            [
                'question' => 'What does a red octagon-shaped sign mean?',
                'correct' => 'A',
                'answers' => ['A' => 'Stop completely', 'B' => 'Yield to cross traffic', 'C' => 'Speed limit ahead', 'D' => 'No entry'],
            ],
            [
                'question' => 'What does an inverted white triangle sign mean?',
                'correct' => 'C',
                'answers' => ['A' => 'Stop sign ahead', 'B' => 'Speed limit change', 'C' => 'Yield to oncoming traffic', 'D' => 'Pedestrian zone'],
            ],
            [
                'question' => 'What does a round red-and-white sign with a horizontal bar mean?',
                'correct' => 'B',
                'answers' => ['A' => 'Slow traffic ahead', 'B' => 'Do not enter', 'C' => 'One-way street', 'D' => 'Stop sign ahead'],
            ],
            [
                'question' => 'What does a yellow diamond-shaped sign generally indicate?',
                'correct' => 'D',
                'answers' => ['A' => 'A regulatory requirement', 'B' => 'A mandatory turn', 'C' => 'A speed limit', 'D' => 'A warning or hazard ahead'],
            ],
            [
                'question' => 'What does a white rectangular sign with black text typically convey?',
                'correct' => 'A',
                'answers' => ['A' => 'A regulation such as speed limit or parking rule', 'B' => 'A road hazard', 'C' => 'A destination guide', 'D' => 'A school zone'],
            ],
            [
                'question' => 'What does a sign showing two arrows pointing in opposite directions on the same road indicate?',
                'correct' => 'C',
                'answers' => ['A' => 'Road ends ahead', 'B' => 'Passing zone starts', 'C' => 'Two-way traffic ahead', 'D' => 'Divided highway begins'],
            ],
            [
                'question' => 'What does an orange construction sign mean?',
                'correct' => 'B',
                'answers' => ['A' => 'Road closed permanently', 'B' => 'Construction or maintenance work ahead — slow down', 'C' => 'Detour begins', 'D' => 'Speed limit is doubled'],
            ],
            [
                'question' => 'What does a blue sign with a white "H" symbol indicate?',
                'correct' => 'D',
                'answers' => ['A' => 'Hotel nearby', 'B' => 'Helipad', 'C' => 'Highway entrance', 'D' => 'Hospital ahead'],
            ],
            [
                'question' => 'What does a sign with a bicycle and a pedestrian figure on a shared path indicate?',
                'correct' => 'A',
                'answers' => ['A' => 'Shared use path for cyclists and pedestrians', 'B' => 'Cyclists must yield to pedestrians at all times', 'C' => 'No cycling allowed', 'D' => 'Pedestrian-only zone'],
            ],
            [
                'question' => 'What does a sign showing a truck on a slope indicate?',
                'correct' => 'C',
                'answers' => ['A' => 'Truck route starts here', 'B' => 'Weight limit enforced', 'C' => 'Steep hill ahead — trucks should check brakes', 'D' => 'Trucks must turn right'],
            ],
            [
                'question' => 'What does a sign with a red circle and a diagonal line through a U-turn arrow mean?',
                'correct' => 'B',
                'answers' => ['A' => 'No left turn', 'B' => 'U-turn prohibited', 'C' => 'No right turn', 'D' => 'One-way road'],
            ],
            [
                'question' => 'What does a green sign with white text on a highway typically indicate?',
                'correct' => 'D',
                'answers' => ['A' => 'Speed regulation', 'B' => 'Construction zone', 'C' => 'Hazard warning', 'D' => 'Directional or distance information'],
            ],
            [
                'question' => 'What does a sign showing a pedestrian walking indicate?',
                'correct' => 'A',
                'answers' => ['A' => 'Pedestrian crossover or school crossing ahead', 'B' => 'Pedestrians prohibited', 'C' => 'Playground area', 'D' => 'Sidewalk ends'],
            ],
            [
                'question' => 'What does a sign with a red circle and a slash through a snowflake mean?',
                'correct' => 'C',
                'answers' => ['A' => 'No winter tires required', 'B' => 'Road closed in winter', 'C' => 'No snowmobiles', 'D' => 'Ice road ahead'],
            ],
            [
                'question' => 'What shape are most warning signs in Canada?',
                'correct' => 'B',
                'answers' => ['A' => 'Circular', 'B' => 'Diamond', 'C' => 'Rectangular', 'D' => 'Triangular'],
            ],
            [
                'question' => 'What does a sign showing a curved arrow to the left mean?',
                'correct' => 'D',
                'answers' => ['A' => 'Left turn only', 'B' => 'No U-turn', 'C' => 'Keep right', 'D' => 'Curve or bend in road ahead to the left'],
            ],
            [
                'question' => 'What does a sign showing two merging arrows mean?',
                'correct' => 'A',
                'answers' => ['A' => 'Lanes are merging ahead', 'B' => 'Road splits', 'C' => 'Passing zone begins', 'D' => 'Traffic enters from both sides'],
            ],
            [
                'question' => 'What does a sign with a red circle and a slash through a left arrow mean?',
                'correct' => 'C',
                'answers' => ['A' => 'Merge left', 'B' => 'Left lane closed', 'C' => 'No left turn', 'D' => 'Keep left'],
            ],
            [
                'question' => 'What does a flashing amber (yellow) light at an intersection mean?',
                'correct' => 'B',
                'answers' => ['A' => 'Stop and wait', 'B' => 'Proceed with caution', 'C' => 'Intersection is closed', 'D' => 'Yield to cross traffic only'],
            ],
            [
                'question' => 'What does a sign showing a railway track (crossbuck) mean?',
                'correct' => 'D',
                'answers' => ['A' => 'Road curves ahead', 'B' => 'Bridge deck ahead', 'C' => 'No trucks allowed', 'D' => 'Railway crossing — yield to trains'],
            ],
            [
                'question' => 'What does a sign showing a winding road indicate?',
                'correct' => 'A',
                'answers' => ['A' => 'Multiple curves ahead — reduce speed', 'B' => 'Slippery road surface', 'C' => 'Roundabout ahead', 'D' => 'Road narrows'],
            ],
            [
                'question' => 'What does a sign showing a deer indicate?',
                'correct' => 'C',
                'answers' => ['A' => 'Farm equipment on road', 'B' => 'Wildlife sanctuary', 'C' => 'Wildlife crossing area — watch for animals', 'D' => 'Hunting zone'],
            ],
            [
                'question' => 'What does a sign with the letter "P" and a red circle with slash mean?',
                'correct' => 'B',
                'answers' => ['A' => 'Parking garage ahead', 'B' => 'No parking', 'C' => 'Paid parking zone', 'D' => 'Parallel parking required'],
            ],
            [
                'question' => 'What does a sign with a black arrow pointing down on a lane overhead indicate?',
                'correct' => 'D',
                'answers' => ['A' => 'Lane closed ahead', 'B' => 'Pedestrian zone', 'C' => 'Bicycle lane only', 'D' => 'You may use this lane'],
            ],
            [
                'question' => 'What does a sign showing a person in a wheelchair indicate?',
                'correct' => 'A',
                'answers' => ['A' => 'Accessible parking or facilities nearby', 'B' => 'Hospital entrance', 'C' => 'Crossing for the visually impaired', 'D' => 'School zone'],
            ],
        ];

        if (empty($signImages)) {
            return $questions;
        }

        foreach ($questions as $index => $question) {
            $questions[$index]['image'] = $signImages[$index % count($signImages)];
        }

        return $questions;
    }
}
