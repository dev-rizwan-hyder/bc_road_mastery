<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('subscription_plans')) {
            Schema::create('subscription_plans', function (Blueprint $table) {
                $table->id();
                $table->string('handle')->unique();
                $table->string('name');
                $table->string('subtitle')->nullable();
                $table->decimal('amount', 10, 2);
                $table->decimal('old_amount', 10, 2)->nullable();
                $table->string('badge')->nullable();
                $table->string('billing_period', 32)->nullable();
                $table->string('billing_label')->nullable();
                $table->string('subscription_tier')->default('premium');
                $table->unsignedInteger('duration_days')->nullable();
                $table->string('access_label')->default('Premium access');
                $table->json('features')->nullable();
                $table->string('accent_class')->nullable();
                $table->boolean('is_featured')->default(false);
                $table->boolean('is_active')->default(true);
                $table->unsignedInteger('sort_order')->default(0);
                $table->text('stripe_payment_link_url')->nullable();
                $table->timestamps();
            });
        }

        if (DB::table('subscription_plans')->count() > 0) {
            return;
        }

        $now = now();

        DB::table('subscription_plans')->insert([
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
                'features' => json_encode([
                    'No refunds after purchase',
                    'All 270 exam-like questions',
                    'Unlimited exam simulators',
                    '360-degree Virtual Road Simulations',
                    'Driving Genie AI and Challenge Bank',
                    '3 Cheat Sheets',
                    'Personalized study plan',
                ]),
                'accent_class' => 'from-sky-500 via-blue-600 to-blue-700',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 10,
                'stripe_payment_link_url' => null,
                'created_at' => $now,
                'updated_at' => $now,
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
                'features' => json_encode([
                    'No refunds after purchase',
                    'All 270 exam-like questions',
                    'Unlimited exam simulators',
                    '360-degree Virtual Road Simulations',
                    'Driving Genie AI and Challenge Bank',
                    '3 Cheat Sheets',
                    'Personalized study plan',
                ]),
                'accent_class' => 'from-blue-600 via-indigo-600 to-indigo-700',
                'is_featured' => true,
                'is_active' => true,
                'sort_order' => 20,
                'stripe_payment_link_url' => null,
                'created_at' => $now,
                'updated_at' => $now,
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
                'features' => json_encode([
                    'No refunds after purchase',
                    'All 270 exam-like questions',
                    'Unlimited exam simulators',
                    '360-degree Virtual Road Simulations',
                    'Driving Genie AI and Challenge Bank',
                    '3 Cheat Sheets',
                    'Personalized study plan',
                ]),
                'accent_class' => 'from-cyan-500 via-sky-600 to-blue-700',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 30,
                'stripe_payment_link_url' => null,
                'created_at' => $now,
                'updated_at' => $now,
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
                'features' => json_encode([
                    'No refunds after purchase',
                    'All 270 exam-like questions',
                    'Unlimited exam simulators',
                    '360-degree Virtual Road Simulations',
                    'Driving Genie AI and Challenge Bank',
                    '3 Cheat Sheets',
                    'Personalized study plan',
                    'Family Sharing (3 people)',
                ]),
                'accent_class' => 'from-emerald-500 via-teal-600 to-cyan-700',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 40,
                'stripe_payment_link_url' => null,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('subscription_plans');
    }
};
