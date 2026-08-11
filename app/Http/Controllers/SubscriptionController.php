<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Province;
use App\Models\SubscriptionPlan;
use App\Services\SubscriptionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Stripe\Exception\ApiErrorException;
use Stripe\StripeClient;

class SubscriptionController extends Controller
{
    public function __construct(private readonly SubscriptionService $subscriptionService) {}

    public function index(): Response
    {
        $user = Auth::user();
        $currentSubscription = $user->activeSubscription();
        $isSubscribed = $user->hasActiveSubscription();

        return Inertia::render('Subscribe', [
            'is_subscribed' => $isSubscribed,
            'remaining' => -1,
            'subscription_tier' => $user->subscription_tier,
            'billing_period' => $user->billing_period,
            'subscription_ends_at' => $user->subscription_ends_at,
            'subscription_name' => $currentSubscription?->getPlanDisplayName(),
        ]);
    }

    public function success(Request $request): Response
    {
        $sessionId = $request->query('session_id');
        $paymentIntentId = $request->query('payment_intent');

        if (is_string($sessionId) && filled($sessionId) && $this->hasStripeCheckoutSessionConfig()) {
            $this->syncCompletedCheckoutSession($request, $sessionId);
        }

        if (is_string($paymentIntentId) && filled($paymentIntentId) && $this->hasStripeCheckoutSessionConfig()) {
            $this->syncCompletedPaymentIntent($request, $paymentIntentId);
        }

        return Inertia::render('PremiumSuccess');
    }

    public function showCheckout(Request $request, string $planHandle): Response
    {
        $plan = $this->resolvePlan($planHandle);

        if (! $plan) {
            abort(404);
        }

        $province = Province::ensureBritishColumbia();

        $stripeCheckoutMode = $this->stripeCheckoutMode($planHandle);

        return Inertia::render('subscribe/checkout', [
            'province' => [
                'slug' => $province->slug,
                'name' => $province->name,
                'taxRate' => $province->taxRate(),
                'taxLabel' => $province->taxLabel(),
            ],
            'plan' => $plan,
            'stripeConfigured' => $stripeCheckoutMode !== null,
            'stripeMode' => $stripeCheckoutMode,
            'stripePublishableKey' => $stripeCheckoutMode === 'inline_card' ? $this->stripePublishableKey() : null,
            'stripeSandbox' => $this->stripeApiMode() === 'test',
            'defaults' => [
                'contact_email' => $request->user()?->email,
                'shipping_full_name' => $request->user()?->name,
                'billing_full_name' => $request->user()?->name,
                'billing_same_as_shipping' => true,
            ],
        ]);
    }

    public function checkout(Request $request, string $planHandle): RedirectResponse
    {
        $plan = $this->resolvePlan($planHandle);

        if (! $plan) {
            return back()->with('error', 'Invalid plan selected.');
        }

        $validated = $this->validateCheckoutRequest($request);

        $paymentLink = $this->paymentLinkForPlan($planHandle, $plan);

        if (! $this->hasStripeCheckoutSessionConfig() && ! filled($paymentLink)) {
            return back()->with('error', 'Stripe checkout is not configured yet.');
        }

        $payment = $this->createPendingPayment(
            $request,
            $plan,
            $validated,
            $paymentLink,
            $this->hasStripeCheckoutSessionConfig() ? 'stripe_checkout_session' : 'stripe_payment_link',
        );

        if ($this->hasStripeCheckoutSessionConfig()) {
            try {
                $checkoutUrl = $this->createStripeCheckoutSessionUrl($request, $payment, $plan, $validated);
            } catch (ApiErrorException $exception) {
                $payment->update(['status' => 'failed']);

                return back()->with('error', 'Stripe could not start checkout. Please try again.');
            }

            $payment->update(['payment_link_url' => $checkoutUrl]);

            return redirect()->away($checkoutUrl);
        }

        if ((float) $payment->tax_amount > 0) {
            $payment->update(['status' => 'failed']);

            return back()->with('error', 'Province tax requires Stripe API checkout. Please configure Stripe API keys instead of fixed payment links.');
        }

        $redirectUrl = $this->buildPaymentLinkUrl($paymentLink, $payment->reference, $validated['contact_email']);

        return redirect()->away($redirectUrl);
    }

    public function paymentIntent(Request $request, string $planHandle): JsonResponse
    {
        $plan = $this->resolvePlan($planHandle);

        if (! $plan) {
            return response()->json(['message' => 'Invalid plan selected.'], 404);
        }

        if (! $this->hasStripeCardConfig()) {
            return response()->json(['message' => 'Stripe card checkout is not configured.'], 422);
        }

        $validated = $this->validateCheckoutRequest($request);
        $payment = $this->createPendingPayment($request, $plan, $validated, null, 'stripe_payment_intent');

        try {
            $paymentIntent = $this->createStripePaymentIntent($request, $payment, $plan, $validated);
        } catch (ApiErrorException $exception) {
            $payment->update(['status' => 'failed']);

            return response()->json(['message' => 'Stripe could not start the card payment. Please try again.'], 422);
        }

        $payment->update(['payment_link_url' => $paymentIntent->id]);

        return response()->json([
            'clientSecret' => $paymentIntent->client_secret,
            'paymentReference' => $payment->reference,
            'successUrl' => $this->absoluteAppUrl($request, route('premium.success', [], false))
                .'?payment_intent='.urlencode((string) $paymentIntent->id),
        ]);
    }

    public function upgrade(Request $request): RedirectResponse
    {
        $user = Auth::user();
        $amount = $request->input('amount', 59.00);
        $planType = $request->input('plan_type', '30-day-access');

        // Use BC province for all subscriptions
        $province = Province::ensureBritishColumbia();

        $durationDays = $this->subscriptionService->getDurationDays($planType);
        $expiresAt = $durationDays ? now()->addDays($durationDays) : null;
        $taxRate = $province->taxRate();
        $taxAmount = round(((float) $amount) * ($taxRate / 100), 2);
        $totalAmount = round(((float) $amount) + $taxAmount, 2);

        Payment::create([
            'user_id' => $user->id,
            'province_id' => $province->id,
            'amount' => $totalAmount,
            'subtotal_amount' => $amount,
            'tax_amount' => $taxAmount,
            'tax_rate' => $taxRate,
            'tax_label' => $province->taxLabel(),
            'currency' => 'CAD',
            'gateway' => 'manual',
            'reference' => 'manual-'.time(),
            'status' => 'paid',
            'plan_handle' => $planType,
            'plan_name' => $this->subscriptionService->getPlanName($planType),
            'access_expires_at' => $expiresAt,
        ]);

        $this->subscriptionService->createSubscription($user, $planType, $province->id);

        return redirect()->route('subscribe')->with('success', 'Subscription activated and payment recorded');
    }

    protected function getPlanName(string $planType): string
    {
        return $this->subscriptionService->getPlanName($planType);
    }

    protected function resolvePlan(string $planHandle): ?array
    {
        return SubscriptionPlan::resolvePlan($planHandle);
    }

    protected function hasStripeCheckoutSessionConfig(): bool
    {
        return $this->isStripeSecretKey($this->stripeSecret());
    }

    protected function hasStripeCardConfig(): bool
    {
        $publishableKey = $this->stripePublishableKey();
        $secret = $this->stripeSecret();

        if (! $this->isStripePublishableKey($publishableKey) || ! $this->isStripeSecretKey($secret)) {
            return false;
        }

        return $this->stripeKeyMode($publishableKey) === $this->stripeKeyMode($secret);
    }

    protected function stripeCheckoutMode(string $planHandle): ?string
    {
        if ($this->hasStripeCardConfig()) {
            return 'inline_card';
        }

        if ($this->hasStripeCheckoutSessionConfig()) {
            return 'checkout_session';
        }

        return filled($this->paymentLinkForPlan($planHandle)) ? 'payment_link' : null;
    }

    protected function paymentLinkForPlan(string $planHandle, ?array $plan = null): ?string
    {
        $plan ??= $this->resolvePlan($planHandle);
        $planPaymentLink = $plan['stripe_payment_link_url'] ?? null;

        if (is_string($planPaymentLink) && filled($planPaymentLink)) {
            return $planPaymentLink;
        }

        $normalizedPlanHandle = SubscriptionPlan::normalizeHandle($planHandle);
        $configuredPaymentLink = config("services.stripe.payment_links.{$normalizedPlanHandle}");

        return is_string($configuredPaymentLink) && filled($configuredPaymentLink)
            ? $configuredPaymentLink
            : null;
    }

    protected function stripePublishableKey(): ?string
    {
        $key = config('services.stripe.key');

        return is_string($key) && filled($key) ? $key : null;
    }

    protected function stripeSecret(): ?string
    {
        $secret = config('services.stripe.secret');

        return is_string($secret) && filled($secret) ? $secret : null;
    }

    protected function stripeApiMode(): ?string
    {
        return $this->stripeKeyMode($this->stripeSecret())
            ?? $this->stripeKeyMode($this->stripePublishableKey());
    }

    protected function stripeKeyMode(?string $key): ?string
    {
        if (! is_string($key) || ! filled($key)) {
            return null;
        }

        if (Str::startsWith($key, ['pk_test_', 'sk_test_', 'rk_test_'])) {
            return 'test';
        }

        if (Str::startsWith($key, ['pk_live_', 'sk_live_', 'rk_live_'])) {
            return 'live';
        }

        return null;
    }

    protected function isStripePublishableKey(?string $key): bool
    {
        return is_string($key) && Str::startsWith($key, ['pk_test_', 'pk_live_']);
    }

    protected function isStripeSecretKey(?string $key): bool
    {
        return is_string($key) && Str::startsWith($key, ['sk_test_', 'sk_live_', 'rk_test_', 'rk_live_']);
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateCheckoutRequest(Request $request): array
    {
        return $request->validate([
            'contact_email' => 'required|email|max:255',
            'contact_phone' => 'nullable|string|max:50',
            'shipping_full_name' => 'nullable|string|max:255',
            'shipping_address_line_1' => 'nullable|string|max:255',
            'shipping_address_line_2' => 'nullable|string|max:255',
            'shipping_city' => 'nullable|string|max:120',
            'shipping_region' => 'nullable|string|max:120',
            'shipping_postal_code' => 'nullable|string|max:40',
            'shipping_country' => 'nullable|string|max:120',
            'billing_same_as_shipping' => 'nullable|boolean',
            'billing_full_name' => 'required|string|max:255',
            'billing_address_line_1' => 'required|string|max:255',
            'billing_address_line_2' => 'nullable|string|max:255',
            'billing_city' => 'required|string|max:120',
            'billing_region' => 'required|string|max:120',
            'billing_postal_code' => 'nullable|string|max:40',
            'billing_country' => 'nullable|string|max:120',
            'agree_to_terms' => 'accepted',
        ]);
    }

    protected function resolveCheckoutProvince(string $provinceSlug): Province
    {
        // BC-only: Always use British Columbia
        return Province::ensureBritishColumbia();
    }

    /**
     * @param  array<string, mixed>  $plan
     * @param  array<string, mixed>  $validated
     */
    protected function createPendingPayment(
        Request $request,
        array $plan,
        array $validated,
        ?string $paymentLink,
        string $gateway,
    ): Payment {
        // BC-only: Always use British Columbia, no need to validate province from form
        $provinceModel = Province::ensureBritishColumbia();
        $totals = $this->calculateCheckoutTotals($provinceModel, $plan);

        $billingFullName = $validated['billing_full_name'];
        $billingAddressLine1 = $validated['billing_address_line_1'];
        $billingAddressLine2 = $validated['billing_address_line_2'] ?? null;
        $billingCity = $validated['billing_city'];
        $billingRegion = $validated['billing_region'];
        $billingPostalCode = $validated['billing_postal_code'];
        $billingCountry = $validated['billing_country'] ?? 'Canada';

        return Payment::create([
            'user_id' => $request->user()->id,
            'province_id' => $provinceModel->id,
            'amount' => $totals['total'],
            'subtotal_amount' => $totals['subtotal'],
            'tax_amount' => $totals['tax_amount'],
            'tax_rate' => $totals['tax_rate'],
            'tax_label' => $totals['tax_label'],
            'currency' => 'CAD',
            'gateway' => $gateway,
            'reference' => 'checkout-'.Str::upper(Str::random(10)),
            'status' => 'pending',
            'plan_handle' => $plan['handle'],
            'plan_name' => $plan['name'],
            'billing_period' => $plan['billing_period'],
            'province_name' => $provinceModel->name,
            'contact_email' => $validated['contact_email'],
            'contact_phone' => $validated['contact_phone'] ?? null,
            'shipping_full_name' => $validated['shipping_full_name'] ?? $billingFullName,
            'shipping_address_line_1' => $validated['shipping_address_line_1'] ?? $billingAddressLine1,
            'shipping_address_line_2' => $validated['shipping_address_line_2'] ?? $billingAddressLine2,
            'shipping_city' => $validated['shipping_city'] ?? $billingCity,
            'shipping_region' => $validated['shipping_region'] ?? $billingRegion,
            'shipping_postal_code' => $validated['shipping_postal_code'] ?? $billingPostalCode,
            'shipping_country' => $validated['shipping_country'] ?? $billingCountry,
            'billing_same_as_shipping' => true,
            'billing_full_name' => $billingFullName,
            'billing_address_line_1' => $billingAddressLine1,
            'billing_address_line_2' => $billingAddressLine2,
            'billing_city' => $billingCity,
            'billing_region' => $billingRegion,
            'billing_postal_code' => $billingPostalCode,
            'billing_country' => $billingCountry,
            'payment_link_url' => $paymentLink,
            'access_expires_at' => $plan['duration_days'] ? now()->addDays($plan['duration_days']) : null,
        ]);
    }

    /**
     * @param  array<string, mixed>  $plan
     * @return array{subtotal: float, tax_amount: float, tax_rate: float, tax_label: string, total: float}
     */
    protected function calculateCheckoutTotals(Province $province, array $plan): array
    {
        $subtotal = round((float) $plan['amount'], 2);
        $taxRate = $province->taxRate();
        $taxAmount = round($subtotal * ($taxRate / 100), 2);

        return [
            'subtotal' => $subtotal,
            'tax_amount' => $taxAmount,
            'tax_rate' => $taxRate,
            'tax_label' => $province->taxLabel(),
            'total' => round($subtotal + $taxAmount, 2),
        ];
    }

    protected function syncCompletedCheckoutSession(Request $request, string $sessionId): void
    {
        try {
            $session = (new StripeClient((string) config('services.stripe.secret')))
                ->checkout
                ->sessions
                ->retrieve($sessionId);
        } catch (ApiErrorException) {
            return;
        }

        if (($session->payment_status ?? null) !== 'paid') {
            return;
        }

        $reference = $session->client_reference_id ?? null;

        if (! is_string($reference) || ! filled($reference)) {
            return;
        }

        $payment = Payment::where('reference', $reference)
            ->where('user_id', $request->user()->id)
            ->first();

        if (! $payment || $payment->status === 'paid') {
            return;
        }

        $durationDays = $this->subscriptionService->getDurationDays($payment->plan_handle);
        $expiresAt = $durationDays ? now()->addDays($durationDays) : null;

        $payment->update([
            'status' => 'paid',
            'access_expires_at' => $expiresAt,
        ]);

        $this->subscriptionService->createSubscription(
            $request->user(),
            $payment->plan_handle,
            $payment->province_id ?: $request->user()->province_id,
        );
    }

    protected function syncCompletedPaymentIntent(Request $request, string $paymentIntentId): void
    {
        try {
            $paymentIntent = (new StripeClient((string) config('services.stripe.secret')))
                ->paymentIntents
                ->retrieve($paymentIntentId);
        } catch (ApiErrorException) {
            return;
        }

        if (($paymentIntent->status ?? null) !== 'succeeded') {
            return;
        }

        $reference = $paymentIntent->metadata->payment_reference ?? null;

        if (! is_string($reference) || ! filled($reference)) {
            return;
        }

        $payment = Payment::where('reference', $reference)
            ->where('user_id', $request->user()->id)
            ->first();

        if (! $payment || $payment->status === 'paid') {
            return;
        }

        $durationDays = $this->subscriptionService->getDurationDays($payment->plan_handle);
        $expiresAt = $durationDays ? now()->addDays($durationDays) : null;

        $payment->update([
            'status' => 'paid',
            'access_expires_at' => $expiresAt,
        ]);

        $this->subscriptionService->createSubscription(
            $request->user(),
            $payment->plan_handle,
            $payment->province_id ?: $request->user()->province_id,
        );
    }

    /**
     * @param  array<string, mixed>  $plan
     * @param  array<string, mixed>  $validated
     *
     * @throws ApiErrorException
     */
    protected function createStripeCheckoutSessionUrl(Request $request, Payment $payment, array $plan, array $validated): string
    {
        $stripe = new StripeClient((string) config('services.stripe.secret'));
        $successUrl = $this->absoluteAppUrl($request, route('premium.success', [], false))
            .'?session_id={CHECKOUT_SESSION_ID}';
        $cancelUrl = $this->absoluteAppUrl($request, route('subscribe.checkout', [
            'plan' => $plan['handle'],
        ], false));

        $lineItems = [[
            'quantity' => 1,
            'price_data' => [
                'currency' => 'cad',
                'unit_amount' => (int) round(((float) ($payment->subtotal_amount ?? $plan['amount'])) * 100),
                'product_data' => [
                    'name' => $plan['name'],
                    'description' => $plan['access_label'],
                    'metadata' => [
                        'plan_handle' => $plan['handle'],
                    ],
                ],
            ],
        ]];

        if ((float) $payment->tax_amount > 0) {
            $lineItems[] = [
                'quantity' => 1,
                'price_data' => [
                    'currency' => 'cad',
                    'unit_amount' => (int) round(((float) $payment->tax_amount) * 100),
                    'product_data' => [
                        'name' => sprintf(
                            'Tax (%s %s%%)',
                            $payment->tax_label ?: 'Tax',
                            rtrim(rtrim(number_format((float) $payment->tax_rate, 3), '0'), '.'),
                        ),
                    ],
                ],
            ];
        }

        $session = $stripe->checkout->sessions->create([
            'mode' => 'payment',
            'payment_method_types' => ['card'],
            'client_reference_id' => $payment->reference,
            'customer_email' => $validated['contact_email'],
            'success_url' => $successUrl,
            'cancel_url' => $cancelUrl,
            'line_items' => $lineItems,
            'metadata' => [
                'payment_reference' => $payment->reference,
                'plan_handle' => $plan['handle'],
                'user_id' => (string) $request->user()->id,
            ],
            'payment_intent_data' => [
                'metadata' => [
                    'payment_reference' => $payment->reference,
                    'plan_handle' => $plan['handle'],
                    'user_id' => (string) $request->user()->id,
                ],
            ],
        ]);

        return (string) $session->url;
    }

    /**
     * @param  array<string, mixed>  $plan
     * @param  array<string, mixed>  $validated
     *
     * @throws ApiErrorException
     */
    protected function createStripePaymentIntent(Request $request, Payment $payment, array $plan, array $validated): object
    {
        return (new StripeClient((string) config('services.stripe.secret')))
            ->paymentIntents
            ->create([
                'amount' => (int) round(((float) $payment->amount) * 100),
                'currency' => 'cad',
                'payment_method_types' => ['card'],
                'receipt_email' => $validated['contact_email'],
                'description' => $plan['name'].' - '.$payment->province_name,
                'metadata' => [
                    'payment_reference' => $payment->reference,
                    'plan_handle' => $plan['handle'],
                    'user_id' => (string) $request->user()->id,
                ],
            ]);
    }

    protected function absoluteAppUrl(Request $request, string $path): string
    {
        return rtrim($request->getSchemeAndHttpHost(), '/').'/'.ltrim($path, '/');
    }

    protected function buildPaymentLinkUrl(string $baseUrl, string $reference, string $email): string
    {
        $parts = parse_url($baseUrl);
        $query = [];

        if (isset($parts['query'])) {
            parse_str($parts['query'], $query);
        }

        $query['prefilled_email'] = $email;
        $query['client_reference_id'] = $reference;

        $rebuilt = ($parts['scheme'] ?? 'https').'://'.($parts['host'] ?? '');

        if (isset($parts['port'])) {
            $rebuilt .= ':'.$parts['port'];
        }

        $rebuilt .= $parts['path'] ?? '';

        return $rebuilt.'?'.http_build_query($query);
    }
}
