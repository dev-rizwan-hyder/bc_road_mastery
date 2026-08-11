import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import {
    PREMIUM_PLANS,
    provinceToCheckoutSlug,
} from '@/data/premium-plans';
import type { PremiumPlan } from '@/data/premium-plans';

const PricingPage = ({
    province,
    plans,
}: {
    province?: string;
    plans?: PremiumPlan[];
}) => {
    const { auth } = usePage().props;
    const isSubscribed = Boolean(auth?.user?.is_subscribed);
    const provinceSlug = provinceToCheckoutSlug(province);
    const visiblePlans = plans?.length ? plans : PREMIUM_PLANS;
    const premiumQuizUrl =
        provinceSlug !== 'canada'
            ? `/courses?province=${encodeURIComponent(provinceSlug)}`
            : '/courses';

    return (
        <div className="w-full px-0 sm:px-4">
            <div className="mx-auto w-full max-w-6xl">
                <div className="mb-10 rounded-[2rem] bg-slate-950/90 p-8 shadow-[0_40px_120px_-50px_rgba(15,23,42,0.7)] backdrop-blur-xl">
                    <div className="flex flex-col gap-3 px-4 text-center text-white sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <div>
                            <p className="text-sm uppercase tracking-[0.26em] text-sky-200/90">
                                Ready to pass your driving test?
                            </p>
                            <p className="mt-3 text-xl font-semibold text-white sm:text-2xl">
                                Choose a plan and unlock premium quiz access.
                            </p>
                        </div>
                        <div className="flex flex-wrap justify-center gap-3">
                            <Link
                                href="/courses"
                                className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
                            >
                                Start for free
                            </Link>
                            <Link
                                href="/subscribe"
                                className="inline-flex items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-400"
                            >
                                Upgrade to Premium
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="grid min-w-0 gap-6 md:grid-cols-2 xl:grid-cols-4">
                    {visiblePlans.map((plan) => {
                        // BC-only: no province in URL, just use plan slug
                        const checkoutUrl = `/subscribe/${plan.planSlug}`;

                        return (
                            <article
                                key={plan.planSlug}
                                className={`relative flex min-w-0 flex-col overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-950 text-white shadow-[0_35px_90px_-40px_rgba(15,23,42,0.5)] transition duration-300 hover:-translate-y-1 ${
                                    plan.featured
                                        ? 'z-10 border-blue-400 ring-2 ring-blue-200/15'
                                        : 'border-slate-800'
                                }`}
                            >
                                {plan.badge && (
                                    <div className="absolute top-4 right-5 z-20 rounded-full bg-white/10 px-3 py-1 text-[10px] font-black tracking-[0.18em] text-white uppercase shadow-lg shadow-black/20">
                                        {plan.badge}
                                    </div>
                                )}

                                <div
                                    className={`relative overflow-hidden bg-gradient-to-br ${plan.accentClass} px-6 pt-10 pb-8 text-white sm:px-8`}
                                >
                                    <div className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10" />
                                    <div className="absolute bottom-0 -left-8 h-20 w-20 rounded-full bg-white/10" />
                                    <div className="relative z-10">
                                        <div className="text-[11px] font-bold tracking-[0.24em] text-white/80 uppercase">
                                            Premium access
                                        </div>
                                        <h3 className="mt-3 text-3xl leading-tight font-black">
                                            {plan.name}
                                        </h3>
                                        <p className="mt-3 max-w-[16rem] text-sm leading-6 text-white/80">
                                            {plan.subtitle}
                                        </p>
                                        <div className="mt-5 flex flex-wrap gap-2">
                                            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-white/90 uppercase">
                                                {plan.billingLabel}
                                            </span>
                                            {plan.save && (
                                                <span className="rounded-full bg-amber-300 px-3 py-1 text-xs font-bold tracking-[0.14em] text-amber-950 uppercase">
                                                    Save ${plan.save}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-1 flex-col p-6 sm:p-8">
                                    <div className="flex items-end gap-3 border-b border-slate-800 pb-6">
                                        <span className="text-4xl font-black text-white">
                                            ${plan.price}
                                        </span>
                                        {plan.oldPrice && (
                                            <span className="pb-1 text-lg font-semibold text-slate-400 line-through">
                                                ${plan.oldPrice}
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-6 flex-1 space-y-4">
                                        {plan.features.map((feature) => (
                                            <div
                                                key={feature}
                                                className="flex gap-3 text-sm text-slate-300"
                                            >
                                                <Check className="h-5 w-5 flex-shrink-0 text-sky-400" />
                                                <span>{feature}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-8 space-y-3 border-t border-slate-800 pt-6">
                                        {isSubscribed ? (
                                            <Link
                                                href={premiumQuizUrl}
                                                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-center font-semibold text-white shadow-lg shadow-emerald-500/20 transition duration-200 hover:bg-emerald-600"
                                            >
                                                <ShieldCheck className="h-5 w-5" />
                                                Continue to premium quizzes
                                            </Link>
                                        ) : (
                                            <Link
                                                href={checkoutUrl}
                                                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-center font-semibold text-slate-950 transition duration-200 hover:bg-slate-200"
                                            >
                                                Subscribe
                                                <ArrowRight className="h-5 w-5" />
                                            </Link>
                                        )}
                                        <div className="text-center text-xs font-medium text-slate-400">
                                            Secure Stripe checkout on the next step
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default PricingPage;
