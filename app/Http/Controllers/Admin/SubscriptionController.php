<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SubscriptionController extends Controller
{
    public function index(Request $request)
    {
        $query = Subscription::with('user')
            ->orderBy('created_at', 'desc');

        // Filter by status
        if ($request->has('status') && in_array($request->query('status'), ['active', 'expired', 'cancelled'])) {
            $query->where('status', $request->query('status'));
        }

        // Filter by plan type
        if ($request->has('plan') && in_array($request->query('plan'), ['7-day-express', '30-day-all-access', '1-year-all-access', 'lifetime-unlimited'])) {
            $query->where('plan_type', $request->query('plan'));
        }

        // Search by user name or email
        if ($request->has('search') && filled($request->query('search'))) {
            $search = $request->query('search');
            $query->whereHas('user', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $subscriptions = $query->paginate(25);

        return Inertia::render('admin/subscriptions/index', [
            'subscriptions' => $subscriptions,
            'filters' => [
                'status' => $request->query('status', ''),
                'plan' => $request->query('plan', ''),
                'search' => $request->query('search', ''),
            ],
        ]);
    }

    public function show(Subscription $subscription)
    {
        $subscription->load('user');

        return Inertia::render('admin/subscriptions/show', [
            'subscription' => $subscription,
        ]);
    }

    public function cancel(Request $request, Subscription $subscription)
    {
        $data = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        $subscription->update([
            'status' => 'cancelled',
            'cancel_reason' => $data['reason'] ?? null,
            'cancelled_at' => now(),
        ]);

        // Update user subscription status
        $subscription->user->update([
            'is_subscribed' => false,
        ]);

        return redirect()->back()->with('success', 'Subscription cancelled successfully.');
    }

    public function block(Request $request, User $user)
    {
        $data = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        $user->update([
            'is_blocked' => true,
        ]);

        // Cancel active subscriptions
        $subscription = $user->activeSubscription();
        if ($subscription) {
            $subscription->update([
                'status' => 'cancelled',
                'cancel_reason' => 'User blocked. ' . ($data['reason'] ?? 'Dispute or violation detected.'),
                'cancelled_at' => now(),
            ]);
        }

        return redirect()->back()->with('success', 'User blocked successfully.');
    }

    public function unblock(User $user)
    {
        $user->update([
            'is_blocked' => false,
        ]);

        return redirect()->back()->with('success', 'User unblocked successfully.');
    }

    public function markDisputed(Request $request, Subscription $subscription)
    {
        $data = $request->validate([
            'dispute_reason' => 'nullable|string|max:500',
        ]);

        $subscription->update([
            'payment_disputed' => true,
            'dispute_reason' => $data['dispute_reason'] ?? null,
        ]);

        return redirect()->back()->with('success', 'Subscription marked as disputed.');
    }

    public function resolveDispute(Subscription $subscription)
    {
        $subscription->update([
            'payment_disputed' => false,
            'dispute_reason' => null,
        ]);

        return redirect()->back()->with('success', 'Dispute resolved.');
    }
}
