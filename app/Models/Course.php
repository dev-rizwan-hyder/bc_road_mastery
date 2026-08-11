<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Course extends Model
{
    use HasFactory;

    protected $fillable = ['province_id', 'title', 'description', 'is_free'];

    protected $casts = [
        'is_free' => 'boolean',
    ];

    public function province()
    {
        return $this->belongsTo(Province::class);
    }

    public function questions()
    {
        return $this->hasMany(Question::class);
    }

    public function attempts()
    {
        return $this->hasMany(QuizAttempt::class);
    }

    public function quizzes()
    {
        // If quizzes are represented by QuizAttempt or a Quiz model isn't present,
        // return attempts for compatibility with existing code expecting 'quizzes'.
        if (class_exists(\App\Models\Quiz::class)) {
            return $this->hasMany(\App\Models\Quiz::class);
        }

        return $this->hasMany(QuizAttempt::class);
    }
}
