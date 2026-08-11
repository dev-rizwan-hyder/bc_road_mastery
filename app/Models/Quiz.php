<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Quiz extends Model
{
    use HasFactory;

    protected $fillable = [
        'course_id',
        'title',
        'time_limit',
        'access_level',
        'template_key',
        'passing_score',
        'duration_seconds',
        'question_target',
    ];

    protected function casts(): array
    {
        return [
            'passing_score' => 'integer',
            'duration_seconds' => 'integer',
            'question_target' => 'integer',
            'time_limit' => 'integer',
        ];
    }

    public function course()
    {
        return $this->belongsTo(Course::class);
    }

    public function questions()
    {
        return $this->hasMany(Question::class, 'quiz_id');
    }

    public function attempts()
    {
        return $this->hasMany(Attempt::class);
    }

    public function isPremium(): bool
    {
        return $this->access_level === 'premium' || (bool) ($this->course?->is_premium_locked);
    }

    public function isFree(): bool
    {
        return ! $this->isPremium();
    }
}
