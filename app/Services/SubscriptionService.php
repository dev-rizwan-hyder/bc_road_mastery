<?php

namespace App\Services;

use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use App\Models\User;

class SubscriptionService
{
    protected const LEGACY_PLAN_ALIASES = [
        '30-day-access' => '30-day-all-access',
        '1-year-lifetime' => 'lifetime-unlimited',
    ];

    protected const PLAN_DURATIONS = [
        '7-day-express' => 7,
        '30-day-all-access' => 30,
        '1-year-all-access' => 365,
        'lifetime-unlimited' => null,
    ];

    protected const PLAN_NAMES = [
        '7-day-express' => '7-Day Express',
        '30-day-all-access' => '30-Day All-Access',
        '1-year-all-access' => '1-Year All-Access',
        'lifetime-unlimited' => 'Lifetime Unlimited',
    ];

    protected const PLAN_BILLING_PERIODS = [
        '7-day-express' => 'weekly',
        '30-day-all-access' => 'monthly',
        '1-year-all-access' => 'yearly',
        'lifetime-unlimited' => null,
    ];

    protected const PLAN_TIERS = [
        '7-day-express' => 'express',
        '30-day-all-access' => 'all_access',
        '1-year-all-access' => 'annual',
        'lifetime-unlimited' => 'lifetime',
    ];

    public function createSubscription(User $user, string $planType, ?int $provinceId = null): Subscription
    {
        $planType = $this->normalizePlanType($planType);

        // Cancel any existing active subscriptions
        $user->subscriptions()
            ->where('status', 'active')
            ->update(['status' => 'expired']);

        $startsAt = now();
        $expiresAt = null;

        $duration = $this->getDurationDays($planType);
        if ($duration) {
            $expiresAt = $startsAt->clone()->addDays($duration);
        }

        $subscription = Subscription::create([
            'user_id' => $user->id,
            'plan_type' => $planType,
            'status' => 'active',
            'starts_at' => $startsAt,
            'expires_at' => $expiresAt,
        ]);

        // Update user subscription status and bind premium access to the selected province.
        $userUpdates = [
            'is_subscribed' => true,
            'subscription_tier' => $this->getTier($planType),
            'billing_period' => $this->getBillingPeriod($planType),
            'subscription_ends_at' => $expiresAt,
        ];

        if ($provinceId) {
            $userUpdates['province_id'] = $provinceId;
        }

        $user->update($userUpdates);

        return $subscription;
    }

    public function cancelSubscription(Subscription $subscription, ?string $reason = null): Subscription
    {
        $subscription->update([
            'status' => 'cancelled',
            'cancel_reason' => $reason,
            'cancelled_at' => now(),
        ]);

        // Update user if no other active subscription
        if (! $subscription->user->subscriptions()->where('status', 'active')->where('id', '!=', $subscription->id)->exists()) {
            $subscription->user->update([
                'is_subscribed' => false,
            ]);
        }

        return $subscription;
    }

    public function expireOverdueSubscriptions(): int
    {
        $count = Subscription::where('status', 'active')
            ->where('expires_at', '<=', now())
            ->update(['status' => 'expired']);

        // Update users with expired subscriptions
        $userIds = Subscription::where('status', 'expired')
            ->where('expires_at', '<=', now())
            ->pluck('user_id')
            ->unique();

        foreach ($userIds as $userId) {
            $user = User::find($userId);
            if ($user && ! $user->subscriptions()->where('status', 'active')->exists()) {
                $user->update(['is_subscribed' => false]);
            }
        }

        return $count;
    }

    public function getDurationDays(string $planType): ?int
    {
        $planType = $this->normalizePlanType($planType);

        $plan = SubscriptionPlan::resolvePlan($planType, false);

        if ($plan) {
            return $plan['duration_days'] !== null ? (int) $plan['duration_days'] : null;
        }

        return self::PLAN_DURATIONS[$planType] ?? null;
    }

    public function getBillingPeriod(string $planType): ?string
    {
        $planType = $this->normalizePlanType($planType);

        $plan = SubscriptionPlan::resolvePlan($planType, false);

        return $plan['billing_period'] ?? self::PLAN_BILLING_PERIODS[$planType] ?? null;
    }

    public function getTier(string $planType): string
    {
        $planType = $this->normalizePlanType($planType);

        $plan = SubscriptionPlan::resolvePlan($planType, false);

        return $plan['subscription_tier'] ?? self::PLAN_TIERS[$planType] ?? $planType;
    }

    public function getPlanName(string $planType): string
    {
        $planType = $this->normalizePlanType($planType);

        $plan = SubscriptionPlan::resolvePlan($planType, false);

        return $plan['name'] ?? self::PLAN_NAMES[$planType] ?? $planType;
    }

    public function normalizePlanType(string $planType): string
    {
        return self::LEGACY_PLAN_ALIASES[$planType] ?? $planType;
    }

    public function getPlanInfo(string $planType): array
    {
        $planType = $this->normalizePlanType($planType);

        $plan = SubscriptionPlan::resolvePlan($planType, false);

        if ($plan) {
            return [
                'name' => $plan['name'],
                'duration_days' => $plan['duration_days'],
                'features' => $plan['features'],
            ];
        }

        return match ($planType) {
            '7-day-express' => [
                'name' => '7-Day Express',
                'duration_days' => 7,
                'features' => ['7 days of access', 'All quizzes', 'Quiz history'],
            ],
            '30-day-all-access' => [
                'name' => '30-Day All-Access',
                'duration_days' => 30,
                'features' => ['30 days of access', 'All quizzes', 'Quiz history', 'Performance analytics'],
            ],
            '1-year-all-access' => [
                'name' => '1-Year All-Access',
                'duration_days' => 365,
                'features' => ['1 year of access', 'All quizzes', 'Quiz history', 'Performance analytics', 'Priority support'],
            ],
            'lifetime-unlimited' => [
                'name' => 'Lifetime Unlimited',
                'duration_days' => null,
                'features' => ['Lifetime access', 'All quizzes', 'Quiz history', 'Performance analytics', 'Priority support'],
            ],
            default => [
                'name' => 'Unknown Plan',
                'duration_days' => null,
                'features' => [],
            ],
        };
    }
}
