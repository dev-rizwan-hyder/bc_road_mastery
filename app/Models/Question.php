<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Question extends Model
{
    use HasFactory;

    protected $fillable = [
        'quiz_id',
        'course_id',
        'universal_question_id',
        'is_universal',
        'question',
        'image',
        'option_a',
        'option_b',
        'option_c',
        'option_d',
        'correct_option',
        'category',
        'time_seconds',
        'explanation',
    ];

    protected function casts(): array
    {
        return [
            'time_seconds' => 'integer',
        ];
    }

    public function quiz()
    {
        return $this->belongsTo(Quiz::class);
    }

    public function course()
    {
        return $this->belongsTo(Course::class);
    }

    public function answers()
    {
        return $this->hasMany(Answer::class);
    }

    /** Public URL for question image (picture questions). */
    public function imageUrl(): ?string
    {
        if ($this->isRemoteImage()) {
            return $this->image;
        }

        $imagePath = $this->storedImagePath();

        if ($imagePath && str_starts_with($imagePath, 'questions/') && Storage::disk('public')->exists($imagePath)) {
            return route('question-images.show', ['path' => $imagePath], false);
        }

        if ($imagePath && Storage::disk('public')->exists($imagePath)) {
            return Storage::disk('public')->url($imagePath);
        }

        if ($imagePath && file_exists(public_path($imagePath))) {
            return '/'.$imagePath;
        }

        if ($this->category === 'signs' && $this->exists) {
            return route('question-signs.show', ['question' => $this->id], false);
        }

        return null;
    }

    private function isRemoteImage(): bool
    {
        if (! $this->image) {
            return false;
        }

        return str_starts_with($this->image, 'http://')
            || str_starts_with($this->image, 'https://')
            || str_starts_with($this->image, '//')
            || str_starts_with($this->image, 'data:');
    }

    private function storedImagePath(): ?string
    {
        if (! $this->image) {
            return null;
        }

        $path = ltrim(trim($this->image), '/');

        if ($path === '') {
            return null;
        }

        foreach (['storage/app/public/', 'public/storage/', 'storage/', 'app/public/'] as $prefix) {
            if (str_starts_with($path, $prefix)) {
                return substr($path, strlen($prefix));
            }
        }

        return $path;
    }

    /** Build 4 MC options for the quiz API (letter id + text). */
    public function multipleChoiceAnswers(): array
    {
        return [
            ['id' => 'A', 'answer' => $this->option_a ?? ''],
            ['id' => 'B', 'answer' => $this->option_b ?? ''],
            ['id' => 'C', 'answer' => $this->option_c ?? ''],
            ['id' => 'D', 'answer' => $this->option_d ?? ''],
        ];
    }
}
