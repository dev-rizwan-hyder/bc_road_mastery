<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Schema;
use Laravel\Fortify\TwoFactorAuthenticatable;

#[Fillable([
    'name',
    'email',
    'password',
    'role',
    'province_id',
    'is_subscribed',
    'is_blocked',
    'subscription_tier',
    'billing_period',
    'subscription_ends_at',
])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable;

    private static ?bool $subscriptionsTableExists = null;

    protected static function booted(): void
    {
        // Automatically assign British Columbia province to new users
        static::creating(function ($model) {
            if (empty($model->province_id)) {
                $bc = Province::ensureBritishColumbia();
                $model->province_id = $bc->id;
            }
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'is_subscribed' => 'boolean',
            'is_blocked' => 'boolean',
            'role' => 'string',
            'subscription_ends_at' => 'datetime',
        ];
    }

    /** Completed quizzes (free tier limit uses this table). */
    public function attempts()
    {
        return $this->hasMany(Attempt::class);
    }

    public function completedFreeQuizCount(): int
    {
        return (int) $this->attempts()
            ->whereHas('quiz', fn ($query) => $query->where('access_level', '!=', 'premium'))
            ->distinct()
            ->count('quiz_id');
    }

    public function hasCompletedQuiz(Quiz|int $quiz): bool
    {
        $quizId = $quiz instanceof Quiz ? $quiz->id : $quiz;

        return $this->attempts()
            ->where('quiz_id', $quizId)
            ->exists();
    }

    public function courseQuizAttempts()
    {
        return $this->hasMany(QuizAttempt::class);
    }

    public function province()
    {
        return $this->belongsTo(Province::class);
    }

    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }

    public function activeSubscription()
    {
        if (! $this->canQuerySubscriptions()) {
            return null;
        }

        return $this->subscriptions()
            ->where('status', 'active')
            ->where(function ($query) {
                $query->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            })
            ->latest()
            ->first();
    }

    public function hasActiveSubscription(): bool
    {
        if ($this->is_subscribed && (! $this->subscription_ends_at || $this->subscription_ends_at->isFuture())) {
            return true;
        }

        if (! $this->canQuerySubscriptions()) {
            return false;
        }

        return $this->activeSubscription() !== null;
    }

    public function getSubscriptionDaysRemaining(): int
    {
        if (! $this->canQuerySubscriptions()) {
            return 0;
        }

        $subscription = $this->activeSubscription();

        if (! $subscription) {
            return 0;
        }

        return $subscription->daysRemaining();
    }

    public function syncSubscriptionState(): bool
    {
        if ($this->is_subscribed && $this->subscription_ends_at && $this->subscription_ends_at->isPast()) {
            $this->forceFill([
                'is_subscribed' => false,
                'subscription_tier' => null,
                'billing_period' => null,
                'subscription_ends_at' => null,
            ])->save();
        }

        return $this->is_subscribed;
    }

    private function canQuerySubscriptions(): bool
    {
        if (self::$subscriptionsTableExists === null) {
            self::$subscriptionsTableExists = Schema::hasTable('subscriptions');
        }

        return self::$subscriptionsTableExists;
    }
}
