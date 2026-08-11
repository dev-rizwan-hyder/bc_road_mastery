<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

class SubscriptionPlan extends Model
{
    use HasFactory;

    protected $fillable = [
        'handle',
        'name',
        'subtitle',
        'amount',
        'old_amount',
        'badge',
        'billing_period',
        'billing_label',
        'subscription_tier',
        'duration_days',
        'access_label',
        'features',
        'accent_class',
        'is_featured',
        'is_active',
        'sort_order',
        'stripe_payment_link_url',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'old_amount' => 'decimal:2',
            'duration_days' => 'integer',
            'features' => 'array',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function publicPlans(): array
    {
        if (Schema::hasTable('subscription_plans')) {
            $plans = self::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('amount')
                ->get();

            if ($plans->isNotEmpty()) {
                return $plans->map->toPlanArray()->values()->all();
            }
        }

        return array_values(self::fallbackPlans());
    }

    public static function resolvePlan(string $handle, bool $activeOnly = true): ?array
    {
        $handle = self::normalizeHandle($handle);

        if (Schema::hasTable('subscription_plans')) {
            $query = self::query()->where('handle', $handle);

            if ($activeOnly) {
                $query->where('is_active', true);
            }

            $plan = $query->first();

            if ($plan) {
                return $plan->toPlanArray();
            }
        }

        $plan = self::fallbackPlans()[$handle] ?? null;

        if (! $plan) {
            return null;
        }

        if ($activeOnly && ($plan['is_active'] ?? true) === false) {
            return null;
        }

        return $plan;
    }

    public static function normalizeHandle(string $handle): string
    {
        return match ($handle) {
            '30-day-access' => '30-day-all-access',
            '1-year-lifetime' => 'lifetime-unlimited',
            default => $handle,
        };
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    public static function fallbackPlans(): array
    {
        $plans = [
            [
                'handle' => '7-day-express',
                'name' => '7-Day Express',
                'subtitle' => 'The focused, no-fluff prep plan',
                'amount' => 39.00,
                'old_amount' => 49.00,
                'badge' => null,
                'billing_period' => 'weekly',
                'billing_label' => 'CAD / 7 days',
                'subscription_tier' => 'express',
                'duration_days' => 7,
                'access_label' => '7 days of premium access',
                'features' => [
                    'No refunds after purchase',
                    'All 270 exam-like questions',
                    'Unlimited exam simulators',
                    '360-degree Virtual Road Simulations',
                    'Driving Genie AI and Challenge Bank',
                    '3 Cheat Sheets',
                    'Personalized study plan',
                ],
                'accent_class' => 'from-sky-500 via-blue-600 to-blue-700',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 10,
                'stripe_payment_link_url' => null,
            ],
            [
                'handle' => '30-day-all-access',
                'name' => '30-Day All-Access',
                'subtitle' => 'Learn at your pace',
                'amount' => 59.00,
                'old_amount' => 75.00,
                'badge' => 'Best value',
                'billing_period' => 'monthly',
                'billing_label' => 'CAD / month',
                'subscription_tier' => 'all_access',
                'duration_days' => 30,
                'access_label' => '30 days of premium access',
                'features' => [
                    'No refunds after purchase',
                    'All 270 exam-like questions',
                    'Unlimited exam simulators',
                    '360-degree Virtual Road Simulations',
                    'Driving Genie AI and Challenge Bank',
                    '3 Cheat Sheets',
                    'Personalized study plan',
                ],
                'accent_class' => 'from-blue-600 via-indigo-600 to-indigo-700',
                'is_featured' => true,
                'is_active' => true,
                'sort_order' => 20,
                'stripe_payment_link_url' => null,
            ],
            [
                'handle' => '1-year-all-access',
                'name' => '1-Year All-Access',
                'subtitle' => 'Best for long-term confidence and retakes',
                'amount' => 99.00,
                'old_amount' => 129.00,
                'badge' => 'Popular yearly',
                'billing_period' => 'yearly',
                'billing_label' => 'CAD / year',
                'subscription_tier' => 'annual',
                'duration_days' => 365,
                'access_label' => '1 year of premium access',
                'features' => [
                    'No refunds after purchase',
                    'All 270 exam-like questions',
                    'Unlimited exam simulators',
                    '360-degree Virtual Road Simulations',
                    'Driving Genie AI and Challenge Bank',
                    '3 Cheat Sheets',
                    'Personalized study plan',
                ],
                'accent_class' => 'from-cyan-500 via-sky-600 to-blue-700',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 30,
                'stripe_payment_link_url' => null,
            ],
            [
                'handle' => 'lifetime-unlimited',
                'name' => 'Lifetime Unlimited',
                'subtitle' => 'One-time payment, never pay again',
                'amount' => 159.00,
                'old_amount' => null,
                'badge' => 'Lifetime peace of mind',
                'billing_period' => null,
                'billing_label' => 'CAD one-time payment',
                'subscription_tier' => 'lifetime',
                'duration_days' => null,
                'access_label' => 'Lifetime premium access',
                'features' => [
                    'No refunds after purchase',
                    'All 270 exam-like questions',
                    'Unlimited exam simulators',
                    '360-degree Virtual Road Simulations',
                    'Driving Genie AI and Challenge Bank',
                    '3 Cheat Sheets',
                    'Personalized study plan',
                    'Family Sharing (3 people)',
                ],
                'accent_class' => 'from-emerald-500 via-teal-600 to-cyan-700',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 40,
                'stripe_payment_link_url' => null,
            ],
        ];

        return collect($plans)
            ->mapWithKeys(fn (array $plan) => [$plan['handle'] => self::normalizePlanArray($plan)])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    public function toPlanArray(): array
    {
        return self::normalizePlanArray([
            'id' => $this->id,
            'handle' => $this->handle,
            'name' => $this->name,
            'subtitle' => $this->subtitle,
            'amount' => (float) $this->amount,
            'old_amount' => $this->old_amount !== null ? (float) $this->old_amount : null,
            'badge' => $this->badge,
            'billing_period' => $this->billing_period,
            'billing_label' => $this->billing_label,
            'subscription_tier' => $this->subscription_tier,
            'duration_days' => $this->duration_days,
            'access_label' => $this->access_label,
            'features' => $this->features ?: [],
            'accent_class' => $this->accent_class,
            'is_featured' => $this->is_featured,
            'is_active' => $this->is_active,
            'sort_order' => $this->sort_order,
            'stripe_payment_link_url' => $this->stripe_payment_link_url,
        ]);
    }

    /**
     * @param  array<string, mixed>  $plan
     * @return array<string, mixed>
     */
    protected static function normalizePlanArray(array $plan): array
    {
        $amount = (float) ($plan['amount'] ?? 0);
        $oldAmount = isset($plan['old_amount']) ? (float) $plan['old_amount'] : null;
        $save = $oldAmount && $oldAmount > $amount ? $oldAmount - $amount : null;

        return [
            ...$plan,
            'amount' => $amount,
            'old_amount' => $oldAmount,
            'price' => self::moneyLabel($amount),
            'oldPrice' => $oldAmount ? self::moneyLabel($oldAmount) : null,
            'save' => $save ? self::moneyLabel($save) : null,
            'planSlug' => $plan['handle'],
            'billingLabel' => $plan['billing_label'] ?: self::billingLabel($plan['billing_period'] ?? null, $plan['duration_days'] ?? null),
            'accentClass' => $plan['accent_class'] ?: 'from-blue-600 via-indigo-600 to-indigo-700',
            'featured' => (bool) ($plan['is_featured'] ?? false),
            'is_active' => (bool) ($plan['is_active'] ?? true),
            'features' => array_values($plan['features'] ?? []),
        ];
    }

    protected static function moneyLabel(float $amount): string
    {
        return fmod($amount, 1.0) === 0.0
            ? number_format($amount, 0)
            : number_format($amount, 2);
    }

    protected static function billingLabel(?string $billingPeriod, ?int $durationDays): string
    {
        return match ($billingPeriod) {
            'weekly' => $durationDays ? 'CAD / '.$durationDays.' days' : 'CAD / week',
            'monthly' => 'CAD / month',
            'yearly' => 'CAD / year',
            default => 'CAD one-time payment',
        };
    }
}
