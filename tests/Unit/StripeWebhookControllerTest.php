<?php

namespace Tests\Unit;

use App\Models\Payment;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class StripeWebhookControllerTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::dropIfExists('subscriptions');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('users');

        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password')->nullable();
            $table->string('role')->nullable();
            $table->unsignedBigInteger('province_id')->nullable();
            $table->boolean('is_subscribed')->default(false);
            $table->boolean('is_blocked')->default(false);
            $table->string('subscription_tier')->nullable();
            $table->string('billing_period')->nullable();
            $table->timestamp('subscription_ends_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('province_id')->nullable();
            $table->decimal('amount', 10, 2);
            $table->string('currency', 8)->default('CAD');
            $table->string('gateway')->nullable();
            $table->string('reference')->nullable();
            $table->string('status')->default('pending');
            $table->string('plan_handle')->nullable();
            $table->string('plan_name')->nullable();
            $table->string('billing_period')->nullable();
            $table->string('province_name')->nullable();
            $table->string('contact_email')->nullable();
            $table->string('contact_phone')->nullable();
            $table->string('shipping_full_name')->nullable();
            $table->string('shipping_address_line_1')->nullable();
            $table->string('shipping_address_line_2')->nullable();
            $table->string('shipping_city')->nullable();
            $table->string('shipping_region')->nullable();
            $table->string('shipping_postal_code')->nullable();
            $table->string('shipping_country')->nullable();
            $table->boolean('billing_same_as_shipping')->default(true);
            $table->string('billing_full_name')->nullable();
            $table->string('billing_address_line_1')->nullable();
            $table->string('billing_address_line_2')->nullable();
            $table->string('billing_city')->nullable();
            $table->string('billing_region')->nullable();
            $table->string('billing_postal_code')->nullable();
            $table->string('billing_country')->nullable();
            $table->string('payment_link_url')->nullable();
            $table->timestamp('access_expires_at')->nullable();
            $table->timestamps();
        });

        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('plan_type');
            $table->string('status')->default('active');
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->string('cancel_reason')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->boolean('payment_disputed')->default(false);
            $table->string('dispute_reason')->nullable();
            $table->timestamps();
        });
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('subscriptions');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('users');

        parent::tearDown();
    }

    public function test_it_activates_a_subscription_for_direct_stripe_buy_button_checkouts(): void
    {
        config()->set('services.stripe.webhook_secret', 'whsec_test_secret');

        $user = User::query()->create([
            'name' => 'Stripe Buyer',
            'email' => 'stripe-buyer@example.com',
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
            'is_subscribed' => false,
        ]);

        $payload = json_encode([
            'id' => 'evt_test_buy_button',
            'type' => 'checkout.session.completed',
            'data' => [
                'object' => [
                    'id' => 'cs_test_buy_button',
                    'amount_total' => 5900,
                    'currency' => 'cad',
                    'customer_email' => $user->email,
                    'customer_details' => [
                        'email' => $user->email,
                    ],
                ],
            ],
        ], JSON_THROW_ON_ERROR);

        $timestamp = time();
        $signature = hash_hmac('sha256', $timestamp.'.'.$payload, 'whsec_test_secret');

        $response = $this->call(
            'POST',
            '/stripe/webhook',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_Stripe-Signature' => "t={$timestamp},v1={$signature}",
            ],
            $payload,
        );

        $response->assertOk();

        $payment = Payment::where('reference', 'cs_test_buy_button')->first();

        $this->assertNotNull($payment);
        $this->assertSame('stripe_buy_button', $payment->gateway);
        $this->assertSame('paid', $payment->status);
        $this->assertSame('30-day-all-access', $payment->plan_handle);
        $this->assertSame($user->email, $payment->contact_email);

        $this->assertDatabaseHas('subscriptions', [
            'user_id' => $user->id,
            'plan_type' => '30-day-all-access',
            'status' => 'active',
        ]);

        $user->refresh();

        $this->assertTrue($user->is_subscribed);
        $this->assertSame('all_access', $user->subscription_tier);
    }
}