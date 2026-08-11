<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Province;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Services\SubscriptionService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Stripe\Exception\SignatureVerificationException;
use Stripe\Webhook;
use UnexpectedValueException;

class StripeWebhookController extends Controller
{
    public function __construct(private readonly SubscriptionService $subscriptionService) {}

    public function __invoke(Request $request): Response
    {
        $secret = config('services.stripe.webhook_secret');
        $signature = $request->header('Stripe-Signature', '');

        if (! filled($secret)) {
            return response('Stripe webhook secret is not configured.', 500);
        }

        try {
            $event = Webhook::constructEvent($request->getContent(), $signature, $secret);
        } catch (UnexpectedValueException|SignatureVerificationException $exception) {
            return response('Invalid webhook payload.', 400);
        }

        if ($event->type === 'payment_intent.succeeded') {
            $this->processPaymentIntentSucceeded($event->data->object);

            return response('Webhook processed.', 200);
        }

        if ($event->type !== 'checkout.session.completed') {
            return response('Ignored.', 200);
        }

        $session = $event->data->object;
        $reference = $session->client_reference_id ?? $session->id ?? null;

        if (! $reference) {
            return response('Missing client reference.', 200);
        }

        $payment = Payment::where('reference', $reference)->first();

        if (! $payment) {
            $payment = $this->createPaymentFromBuyButtonSession($session, $reference);
        }

        if (! $payment) {
            return response('Payment not found.', 200);
        }

        if ($payment->status === 'paid') {
            return response('Already processed.', 200);
        }

        $this->activatePayment($payment);

        return response('Webhook processed.', 200);
    }

    protected function processPaymentIntentSucceeded(object $paymentIntent): void
    {
        $reference = $paymentIntent->metadata->payment_reference ?? null;

        if (! is_string($reference) || ! filled($reference)) {
            return;
        }

        $payment = Payment::where('reference', $reference)->first();

        if (! $payment || $payment->status === 'paid') {
            return;
        }

        $this->activatePayment($payment);
    }

    protected function activatePayment(Payment $payment): void
    {
        $durationDays = $this->subscriptionService->getDurationDays($payment->plan_handle);
        $expiresAt = $durationDays ? now()->addDays($durationDays) : null;

        $payment->status = 'paid';
        $payment->access_expires_at = $expiresAt;
        $payment->save();

        $user = $payment->user;

        if ($user) {
            $this->subscriptionService->createSubscription(
                $user,
                $payment->plan_handle,
                $payment->province_id ?: $user->province_id,
            );
        }
    }

    protected function createPaymentFromBuyButtonSession(object $session, string $reference): ?Payment
    {
        $planHandle = $this->resolvePlanHandleFromSession($session);
        $email = $session->customer_details->email ?? $session->customer_email ?? null;
        $province = $this->resolveProvinceFromSession($session);

        if (! $planHandle || ! $email) {
            return null;
        }

        $user = User::where('email', $email)->first();

        if (! $user) {
            return null;
        }

        $amountTotal = (int) ($session->amount_total ?? 0);
        $currency = strtoupper((string) ($session->currency ?? 'CAD'));
        $durationDays = $this->subscriptionService->getDurationDays($planHandle);
        $expiresAt = $durationDays ? now()->addDays($durationDays) : null;

        return Payment::create([
            'user_id' => $user->id,
            'province_id' => $province?->id,
            'amount' => $amountTotal > 0 ? $amountTotal / 100 : 0,
            'subtotal_amount' => $amountTotal > 0 ? $amountTotal / 100 : 0,
            'tax_amount' => 0,
            'tax_rate' => 0,
            'tax_label' => $province?->taxLabel(),
            'currency' => $currency,
            'gateway' => 'stripe_buy_button',
            'reference' => $reference,
            'status' => 'pending',
            'plan_handle' => $planHandle,
            'plan_name' => $this->subscriptionService->getPlanName($planHandle),
            'billing_period' => $this->subscriptionService->getBillingPeriod($planHandle),
            'province_name' => $province?->name,
            'contact_email' => $email,
            'payment_link_url' => null,
            'access_expires_at' => $expiresAt,
        ]);
    }

    protected function resolvePlanHandleFromSession(object $session): ?string
    {
        $metadataPlan = $session->metadata->plan_handle ?? $session->payment_intent_data->metadata->plan_handle ?? null;

        if (is_string($metadataPlan) && SubscriptionPlan::resolvePlan($metadataPlan, false)) {
            return SubscriptionPlan::normalizeHandle($metadataPlan);
        }

        $amountTotal = (int) ($session->amount_total ?? 0);
        $currency = strtoupper((string) ($session->currency ?? 'CAD'));

        if ($currency !== 'CAD') {
            return null;
        }

        foreach (SubscriptionPlan::publicPlans() as $plan) {
            if ((int) round(((float) $plan['amount']) * 100) === $amountTotal) {
                return $plan['handle'];
            }
        }

        return match ($amountTotal) {
            3900 => '7-day-express',
            5900 => '30-day-all-access',
            9900 => '1-year-all-access',
            15900 => 'lifetime-unlimited',
            default => null,
        };
    }

    protected function resolveProvinceFromSession(object $session): ?Province
    {
        $provinceSlug = $session->metadata->province ?? $session->payment_intent_data->metadata->province ?? null;

        if (! is_string($provinceSlug) || ! filled($provinceSlug)) {
            return null;
        }

        return Province::publicCatalog()->where('slug', $provinceSlug)->first();
    }
}
