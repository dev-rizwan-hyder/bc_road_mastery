<?php

namespace Tests\Unit;

use App\Http\Controllers\SubscriptionController;
use App\Services\SubscriptionService;
use Tests\TestCase;

class SubscriptionControllerStripeConfigTest extends TestCase
{
    public function test_live_stripe_keys_enable_inline_card_checkout_without_sandbox_mode(): void
    {
        config()->set('services.stripe.key', 'pk_live_checkout_test');
        config()->set('services.stripe.secret', 'sk_live_checkout_test');
        config()->set('services.stripe.payment_links.30-day-all-access', null);

        $controller = new class(new SubscriptionService) extends SubscriptionController
        {
            public function checkoutMode(string $planHandle): ?string
            {
                return $this->stripeCheckoutMode($planHandle);
            }

            public function publishableKey(): ?string
            {
                return $this->stripePublishableKey();
            }

            public function apiMode(): ?string
            {
                return $this->stripeApiMode();
            }
        };

        $this->assertSame('inline_card', $controller->checkoutMode('30-day-all-access'));
        $this->assertSame('pk_live_checkout_test', $controller->publishableKey());
        $this->assertSame('live', $controller->apiMode());
    }

    public function test_mixed_stripe_key_modes_use_hosted_checkout_instead_of_inline_card(): void
    {
        config()->set('services.stripe.key', 'pk_test_checkout_test');
        config()->set('services.stripe.secret', 'sk_live_checkout_test');
        config()->set('services.stripe.payment_links.30-day-all-access', null);

        $controller = new class(new SubscriptionService) extends SubscriptionController
        {
            public function checkoutMode(string $planHandle): ?string
            {
                return $this->stripeCheckoutMode($planHandle);
            }

            public function apiMode(): ?string
            {
                return $this->stripeApiMode();
            }
        };

        $this->assertSame('checkout_session', $controller->checkoutMode('30-day-all-access'));
        $this->assertSame('live', $controller->apiMode());
    }
}
