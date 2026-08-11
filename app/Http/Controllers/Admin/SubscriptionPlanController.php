<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SubscriptionPlan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SubscriptionPlanController extends Controller
{
    public function index(): Response
    {
        $plans = SubscriptionPlan::query()
            ->orderBy('sort_order')
            ->orderBy('amount')
            ->get()
            ->map->toPlanArray()
            ->values();

        return Inertia::render('admin/Packages', [
            'plans' => $plans,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validatedPlanData($request);

        SubscriptionPlan::create($data);

        return back()->with('success', 'Package added.');
    }

    public function update(Request $request, SubscriptionPlan $subscriptionPlan): RedirectResponse
    {
        $data = $this->validatedPlanData($request, $subscriptionPlan);

        $subscriptionPlan->update($data);

        return back()->with('success', 'Package updated.');
    }

    public function destroy(SubscriptionPlan $subscriptionPlan): RedirectResponse
    {
        $subscriptionPlan->delete();

        return back()->with('success', 'Package deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    protected function validatedPlanData(Request $request, ?SubscriptionPlan $plan = null): array
    {
        $validated = $request->validate([
            'handle' => [
                'required',
                'string',
                'max:120',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('subscription_plans', 'handle')->ignore($plan?->id),
            ],
            'name' => 'required|string|max:160',
            'subtitle' => 'nullable|string|max:255',
            'amount' => 'required|numeric|min:0|max:999999',
            'old_amount' => 'nullable|numeric|min:0|max:999999',
            'badge' => 'nullable|string|max:120',
            'billing_period' => 'nullable|in:weekly,monthly,yearly',
            'billing_label' => 'nullable|string|max:120',
            'subscription_tier' => 'required|string|max:80',
            'duration_days' => 'nullable|integer|min:1|max:36500',
            'access_label' => 'required|string|max:160',
            'features' => 'nullable|string|max:4000',
            'accent_class' => 'nullable|string|max:255',
            'sort_order' => 'required|integer|min:0|max:100000',
            'stripe_payment_link_url' => 'nullable|string|max:2048',
        ]);

        $features = collect(preg_split('/\r\n|\r|\n/', (string) ($validated['features'] ?? '')))
            ->map(fn (string $feature) => trim($feature))
            ->filter()
            ->values()
            ->all();

        return [
            ...$validated,
            'amount' => round((float) $validated['amount'], 2),
            'old_amount' => filled($validated['old_amount'] ?? null) ? round((float) $validated['old_amount'], 2) : null,
            'billing_period' => $validated['billing_period'] ?: null,
            'duration_days' => filled($validated['duration_days'] ?? null) ? (int) $validated['duration_days'] : null,
            'features' => $features,
            'is_featured' => $request->boolean('is_featured'),
            'is_active' => $request->boolean('is_active'),
            'stripe_payment_link_url' => filled($validated['stripe_payment_link_url'] ?? null)
                ? $validated['stripe_payment_link_url']
                : null,
        ];
    }
}
