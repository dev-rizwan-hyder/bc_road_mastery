<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Attempt extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'quiz_id',
        'score',
        'passed',
        'time_spent_seconds',
        'correct_count',
        'detail_json',
    ];

    protected function casts(): array
    {
        return [
            'passed' => 'boolean',
            'detail_json' => 'array',
            'time_spent_seconds' => 'integer',
            'correct_count' => 'integer',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function quiz()
    {
        return $this->belongsTo(Quiz::class);
    }
}
