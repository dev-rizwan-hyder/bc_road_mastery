<?php

namespace Tests\Feature;

use App\Models\Attempt;
use App\Models\Course;
use App\Models\Province;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithoutMiddleware;
use Tests\TestCase;

class QuizSubmissionTest extends TestCase
{
    use RefreshDatabase, WithoutMiddleware;

    private User $user;

    private Quiz $quiz;

    protected function setUp(): void
    {
        parent::setUp();

        // Create a user with active subscription
        $this->user = User::factory()->create([
            'is_subscribed' => true,
            'subscription_tier' => '30_days',
            'subscription_ends_at' => now()->addDays(30),
        ]);

        // Create province and course
        $province = Province::factory()->create([
            'code' => 'ON',
            'name' => 'Ontario',
            'slug' => 'ontario',
        ]);
        $course = Course::factory()->create(['province_id' => $province->id]);

        // Create quiz
        $this->quiz = Quiz::factory()->create([
            'course_id' => $course->id,
            'access_level' => 'free',
            'question_target' => 20,
        ]);
    }

    public function test_guest_is_redirected_to_login_for_free_quiz(): void
    {
        $response = $this->get("/quiz/{$this->quiz->id}");

        $response->assertRedirect(route('login', [
            'redirect' => route('quiz.show', $this->quiz->id),
        ]));
    }

    public function test_completed_free_quiz_cannot_be_opened_again(): void
    {
        $user = User::factory()->create();
        $this->createQuestions($this->quiz, 10, 'rules', 10, 'signs');

        Attempt::create([
            'user_id' => $user->id,
            'quiz_id' => $this->quiz->id,
            'score' => 80,
            'passed' => true,
        ]);

        $response = $this->actingAs($user)->get("/quiz/{$this->quiz->id}");

        $response->assertRedirect(route('province.show', 'ontario'));
    }

    public function test_user_with_three_free_quizzes_can_open_another_free_quiz(): void
    {
        $user = User::factory()->create();
        $course = $this->quiz->course;

        for ($i = 0; $i < 3; $i++) {
            $usedQuiz = Quiz::factory()->create([
                'course_id' => $course->id,
                'access_level' => 'free',
            ]);
            $this->createQuestions($usedQuiz, 10, 'rules', 10, 'signs');

            Attempt::create([
                'user_id' => $user->id,
                'quiz_id' => $usedQuiz->id,
                'score' => 80,
                'passed' => true,
            ]);
        }

        $this->createQuestions($this->quiz, 10, 'rules', 10, 'signs');

        $response = $this->actingAs($user)->get("/quiz/{$this->quiz->id}");

        $response->assertOk();
    }

    public function test_completed_free_quiz_cannot_be_submitted_again(): void
    {
        $user = User::factory()->create();
        $this->createQuestions($this->quiz, 10, 'rules', 10, 'signs');

        Attempt::create([
            'user_id' => $user->id,
            'quiz_id' => $this->quiz->id,
            'score' => 80,
            'passed' => true,
        ]);

        $response = $this->actingAs($user)
            ->postJson("/quiz/{$this->quiz->id}/submit", [
                'question_ids' => $this->questionIds($this->quiz),
                'answers' => $this->generateAnswers($this->quiz, 20),
                'time_spent_seconds' => 600,
            ]);

        $response->assertForbidden();
        $response->assertJsonPath('error', 'You have already completed this free quiz.');
    }

    public function test_quiz_submission_validates_exactly_20_questions(): void
    {
        // Create only 15 questions (should fail)
        $this->createQuestions($this->quiz, 10, 'rules', 5, 'signs');

        $answers = $this->generateAnswers($this->quiz, 15);

        $response = $this->actingAs($this->user)
            ->postJson("/quiz/{$this->quiz->id}/submit", [
                'question_ids' => $this->questionIds($this->quiz),
                'answers' => $answers,
                'time_spent_seconds' => 600,
            ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors('question_ids');
    }

    public function test_quiz_submission_allows_twenty_rules_only_questions(): void
    {
        $this->createQuestions($this->quiz, 20, 'rules', 0, 'signs');

        $answers = $this->generateAnswers($this->quiz, 20);

        $response = $this->actingAs($this->user)
            ->postJson("/quiz/{$this->quiz->id}/submit", [
                'question_ids' => $this->questionIds($this->quiz),
                'answers' => $answers,
                'time_spent_seconds' => 600,
            ]);

        $response->assertStatus(200);
    }

    public function test_quiz_submission_succeeds_with_twenty_assigned_questions(): void
    {
        $this->createQuestions($this->quiz, 0, 'rules', 20, 'signs');

        $answers = $this->generateAnswers($this->quiz, 20);

        $response = $this->actingAs($this->user)
            ->postJson("/quiz/{$this->quiz->id}/submit", [
                'question_ids' => $this->questionIds($this->quiz),
                'answers' => $answers,
                'time_spent_seconds' => 600,
            ]);

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'score',
            'passed',
            'correct_count',
            'total',
            'time_spent_seconds',
            'attempt_id',
            'remaining',
            'results_url',
        ]);
    }

    public function test_quiz_show_returns_twenty_assigned_questions(): void
    {
        $this->createQuestions($this->quiz, 20, 'rules', 0, 'signs');

        $response = $this->actingAs($this->user)
            ->get("/quiz/{$this->quiz->id}");

        $response->assertStatus(200);

        // Access Inertia props
        $props = $response->viewData('props');
        $questions = $props['quiz']['questions'] ?? [];
        $this->assertCount(20, $questions);
        $this->assertStringContainsString('questions=', $props['quiz']['download_url']);
        $this->assertStringContainsString('questions=', $props['quiz']['cheat_sheet_url']);
    }

    public function test_premium_user_can_download_quiz_and_cheatsheet(): void
    {
        $this->createQuestions($this->quiz, 25, 'rules', 25, 'signs');

        $quizDownload = $this->actingAs($this->user)
            ->get(route('quiz.download', $this->quiz));

        $quizDownload->assertOk();
        $quizDownload->assertHeader('Content-Type', 'application/pdf');
        $this->assertStringStartsWith('%PDF-1.4', $quizDownload->getContent());
        $this->assertStringContainsString('Premium Quiz Download', $quizDownload->getContent());
        $this->assertStringContainsString('20 questions', $quizDownload->getContent());
        $this->assertStringContainsString('Rules question 0', $quizDownload->getContent());
        $this->assertStringNotContainsString('Question 21', $quizDownload->getContent());

        $cheatSheet = $this->actingAs($this->user)
            ->get(route('quiz.cheatsheet', $this->quiz));

        $cheatSheet->assertOk();
        $cheatSheet->assertHeader('Content-Type', 'application/pdf');
        $this->assertStringStartsWith('%PDF-1.4', $cheatSheet->getContent());
        $this->assertStringContainsString('Premium Cheat Sheet', $cheatSheet->getContent());
        $this->assertStringContainsString('\(Correct\)', $cheatSheet->getContent());
        $this->assertStringContainsString('Explanation:', $cheatSheet->getContent());
    }

    public function test_non_premium_user_cannot_download_quiz_materials(): void
    {
        $user = User::factory()->create();
        $this->createQuestions($this->quiz, 10, 'rules', 10, 'signs');

        $this->actingAs($user)
            ->get(route('quiz.download', $this->quiz))
            ->assertRedirect(route('subscribe'));

        $this->actingAs($user)
            ->get(route('quiz.cheatsheet', $this->quiz))
            ->assertRedirect(route('subscribe'));
    }

    private function createQuestions(Quiz $quiz, int $rulesCount, string $rulesCategory, int $signsCount, string $signsCategory): void
    {
        // Create rules questions
        for ($i = 0; $i < $rulesCount; $i++) {
            Question::factory()->create([
                'quiz_id' => $quiz->id,
                'course_id' => $quiz->course_id,
                'category' => $rulesCategory,
                'question' => "Rules question $i",
            ]);
        }

        // Create signs questions
        for ($i = 0; $i < $signsCount; $i++) {
            Question::factory()->create([
                'quiz_id' => $quiz->id,
                'course_id' => $quiz->course_id,
                'category' => $signsCategory,
                'question' => "Signs question $i",
            ]);
        }
    }

    private function generateAnswers(Quiz $quiz, int $count): array
    {
        $questions = $quiz->questions()->limit($count)->get();
        $answers = [];

        foreach ($questions as $question) {
            $answers[$question->id] = 'A';
        }

        return $answers;
    }

    private function questionIds(Quiz $quiz): array
    {
        return $quiz->questions()->pluck('id')->all();
    }
}
