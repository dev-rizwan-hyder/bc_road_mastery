<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index()
    {
        $free = User::where('is_subscribed', false)->orderBy('name')->get();
        $premium = User::where('is_subscribed', true)->orderBy('name')->get();

        return Inertia::render('admin/Users', ['free' => $free, 'premium' => $premium]);
    }

    public function premium(Request $request)
    {
        $period = $request->query('period', 'all');

        $q = User::query()->where('is_subscribed', true);

        if ($period !== 'all' && in_array($period, ['weekly', 'monthly', 'yearly'], true)) {
            $q->where('billing_period', $period);
        }

        $users = $q->orderBy('name')->get();

        return Inertia::render('admin/users/premium', [
            'users' => $users,
            'filterPeriod' => $period,
        ]);
    }

    public function management()
    {
        $users = User::orderBy('created_at', 'desc')
            ->get()
            ->map(function ($user) {
                $subscription = $user->activeSubscription();
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'is_subscribed' => $user->hasActiveSubscription(),
                    'subscription_tier' => $subscription ? $subscription->plan_type : null,
                    'billing_period' => $subscription ? $subscription->plan_type : null,
                    'subscription_ends_at' => $subscription ? $subscription->expires_at : null,
                ];
            });

        return Inertia::render('admin/users/management', [
            'users' => $users,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => ['nullable', Rule::in(['student', 'admin'])],
        ]);

        User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'] ?? 'student',
            'is_subscribed' => false,
        ]);

        return redirect()->back()->with('success', 'User created');
    }

    public function updateSubscription(Request $request, User $user)
    {
        $data = $request->validate([
            'is_subscribed' => 'required|boolean',
            'subscription_tier' => ['nullable', Rule::in(['express', '30_days', 'lifetime'])],
            'billing_period' => ['nullable', Rule::in(['weekly', 'monthly', 'yearly'])],
            'subscription_ends_at' => 'nullable|date',
        ]);

        $user->is_subscribed = $data['is_subscribed'];
        $user->subscription_tier = $data['subscription_tier'];
        $user->billing_period = $data['billing_period'];
        $user->subscription_ends_at = $data['subscription_ends_at'] ?? null;
        $user->save();

        return redirect()->back()->with('success', 'Subscription updated');
    }

    public function destroy(User $user)
    {
        $user->delete();

        return redirect()->back()->with('success', 'User deleted');
    }

    public function sendReset(User $user)
    {
        Password::sendResetLink(['email' => $user->email]);

        return redirect()->back()->with('success', 'Password reset sent');
    }
}
