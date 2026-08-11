<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Subscription extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'plan_type',
        'status',
        'starts_at',
        'expires_at',
        'cancel_reason',
        'cancelled_at',
        'payment_disputed',
        'dispute_reason',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'expires_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'payment_disputed' => 'boolean',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function isActive(): bool
    {
        return $this->status === 'active' && 
               (!$this->expires_at || $this->expires_at->isFuture());
    }

    public function daysRemaining(): int
    {
        if (!$this->expires_at) {
            return -1; // Lifetime
        }

        if ($this->expires_at->isPast()) {
            return 0;
        }

        return now()->diffInDays($this->expires_at);
    }

    public function getPlanDisplayName(): string
    {
        $plan = SubscriptionPlan::resolvePlan($this->plan_type, false);

        if ($plan) {
            return $plan['name'];
        }

        return match ($this->plan_type) {
            '7-day-express' => '7-Day Express',
            '30-day-access',
            '30-day-all-access' => '30-Day All-Access',
            '1-year-lifetime',
            '1-year-all-access' => '1-Year All-Access',
            'lifetime-unlimited' => 'Lifetime Unlimited',
            default => $this->plan_type,
        };
    }
}
