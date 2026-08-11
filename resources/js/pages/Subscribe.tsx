import { Head, Link } from '@inertiajs/react';

export default function Subscribe({
    is_subscribed,
    remaining,
    subscription_name,
    subscription_ends_at,
}: any) {
    return (
        <div className="mx-auto max-w-3xl p-6">
            <Head title="Subscribe" />
            <h1 className="text-3xl font-bold">Subscription</h1>
            <p className="mt-3 text-gray-600">
                Status: {is_subscribed ? 'Premium' : 'Free'}
            </p>

            {!is_subscribed && (
                <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-6">
                    <p className="font-medium text-blue-950">
                        Free quizzes:{' '}
                        {remaining === -1 ? 'Unlimited' : remaining}
                    </p>
                    <p className="mt-2 text-sm text-blue-900">
                        Free quizzes are available for British Columbia. Upgrade to premium to unlock all premium quizzes and study materials.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                        <Link
                            href="/packages"
                            className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                        >
                            View all plans
                        </Link>
                        <Link
                            href="/courses"
                            className="rounded-lg border border-blue-200 px-4 py-2 text-blue-800"
                        >
                            Back to courses
                        </Link>
                    </div>
                </div>
            )}

            {is_subscribed && (
                <div className="mt-6 rounded-xl border border-green-100 bg-green-50 p-6">
                    <p className="font-medium text-green-950">
                        Current plan: {subscription_name ?? 'Premium'}
                    </p>
                    <p className="mt-2 text-sm text-green-900">
                        {subscription_ends_at
                            ? `Access ends on ${new Date(subscription_ends_at).toLocaleString()}.`
                            : 'Your premium access is lifetime and does not expire.'}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                        <Link
                            href="/courses"
                            className="rounded-lg bg-green-600 px-4 py-2 text-white"
                        >
                            Continue to premium quizzes
                        </Link>
                        <Link
                            href="/premium-dashboard"
                            className="rounded-lg border border-green-200 px-4 py-2 text-green-800"
                        >
                            Open premium dashboard
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}
