<?php

use App\Models\Question;
use App\Models\Quiz;

test('sign questions without uploads use a generated sign image', function () {
    $quiz = Quiz::factory()->create();
    $question = Question::factory()->create([
        'quiz_id' => $quiz->id,
        'course_id' => $quiz->course_id,
        'category' => 'signs',
        'image' => null,
        'question' => 'What does a red octagon-shaped sign mean?',
    ]);

    expect($question->imageUrl())->toBe("/question-signs/{$question->id}.svg");

    $this->get($question->imageUrl())
        ->assertOk()
        ->assertHeader('Content-Type', 'image/svg+xml; charset=UTF-8')
        ->assertSee('STOP', false);
});

test('rules questions without uploads do not get generated images', function () {
    $quiz = Quiz::factory()->create();
    $question = Question::factory()->create([
        'quiz_id' => $quiz->id,
        'course_id' => $quiz->course_id,
        'category' => 'rules',
        'image' => null,
    ]);

    expect($question->imageUrl())->toBeNull();
});

test('sign questions with missing storage paths use generated sign images', function () {
    $quiz = Quiz::factory()->create();
    $question = Question::factory()->create([
        'quiz_id' => $quiz->id,
        'course_id' => $quiz->course_id,
        'category' => 'signs',
        'image' => '/storage/questions/missing-sign.png',
        'question' => 'What does an inverted white triangle sign mean?',
    ]);

    expect($question->imageUrl())->toBe("/question-signs/{$question->id}.svg");
});
