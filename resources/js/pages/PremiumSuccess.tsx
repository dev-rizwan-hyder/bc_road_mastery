import { Head, Link, usePage } from '@inertiajs/react';

export default function PremiumSuccess() {
    const page = usePage();
    const isSubscribed = Boolean(page.props.auth?.user?.is_subscribed);
    const params = new URLSearchParams(
        typeof window !== 'undefined' ? window.location.search : '',
    );
    const province = params.get('province');
    const premiumQuizUrl = province
        ? `/courses?province=${encodeURIComponent(province)}`
        : '/courses';

    return (
        <>
            <Head title="Premium Access" />

            <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.18),_transparent_35%),linear-gradient(180deg,#eff6ff_0%,#ffffff_100%)] px-4 py-16 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-4xl">
                    <div className="rounded-[2rem] border border-blue-100 bg-white p-8 text-center shadow-[0_24px_70px_-40px_rgba(15,23,42,0.35)] md:p-12">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-4xl text-emerald-600">
                            ✓
                        </div>

                        <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-950 md:text-5xl">
                            {isSubscribed
                                ? 'Premium access is ready'
                                : 'Payment received'}
                        </h1>

                        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                            {isSubscribed
                                ? 'Your account now has premium access. Continue to your premium quizzes or open your dashboard to track progress.'
                                : 'If your premium access is not visible yet, give the Stripe webhook a moment to finish syncing your account, then refresh this page.'}
                        </p>

                        <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
                            <Link
                                href={premiumQuizUrl}
                                className="rounded-xl bg-blue-600 px-8 py-4 font-semibold text-white transition-colors hover:bg-blue-700"
                            >
                                Continue to premium quizzes
                            </Link>
                            <Link
                                href="/premium-dashboard"
                                className="rounded-xl border border-slate-200 px-8 py-4 font-semibold text-slate-900 transition-colors hover:bg-slate-50"
                            >
                                Open premium dashboard
                            </Link>
                        </div>

                        <div className="mt-8 rounded-2xl bg-slate-50 p-5 text-left text-sm leading-7 text-slate-600">
                            Use the same email in Stripe checkout as your site
                            account so purchases can be matched automatically.
                            If you configure Stripe Buy Button redirects, point
                            them to{' '}
                            <span className="font-semibold text-slate-900">
                                /premium-success
                            </span>{' '}
                            and add{' '}
                            <span className="font-semibold text-slate-900">
                                ?province=ontario
                            </span>{' '}
                            when you want province-specific continuation.
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
