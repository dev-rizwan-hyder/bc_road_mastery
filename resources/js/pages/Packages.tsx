import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, CreditCard, ShieldCheck, Sparkles } from 'lucide-react';
import LandingLayout from '@/layouts/landing-layout';
import PricingPage from '@/components/pricing-page';
import type { PremiumPlan } from '@/data/premium-plans';

const Packages: React.FC<{ plans?: PremiumPlan[] }> = ({ plans }) => {
    const trustItems = [
        { icon: ShieldCheck, label: 'Secure checkout' },
        { icon: CreditCard, label: 'Stripe payment' },
        { icon: CheckCircle2, label: 'Instant access' },
    ];

    return (
        <LandingLayout>
            <Head title="Premium Packages" />

            <section className="bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.16),_transparent_34%),linear-gradient(180deg,#ffffff_0%,#eef6ff_100%)] py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-3xl">
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-4 py-2 text-xs font-semibold tracking-[0.22em] text-blue-700 uppercase shadow-sm">
                                <Sparkles className="h-4 w-4" />
                                Premium Packages
                            </div>
                            <h1 className="text-4xl font-black tracking-tight text-slate-950 md:text-5xl">
                                Choose the package that fits your test date.
                            </h1>
                            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                                Compare every premium plan in one place. Select
                                a package, review your details, then continue to
                                secure Stripe checkout.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3 lg:w-[30rem]">
                            {trustItems.map(({ icon: Icon, label }) => (
                                <div
                                    key={label}
                                    className="rounded-2xl border border-blue-100 bg-white/85 p-4 text-sm font-semibold text-slate-800 shadow-sm"
                                >
                                    <Icon className="mb-3 h-5 w-5 text-blue-600" />
                                    {label}
                                </div>
                            ))}
                        </div>
                    </div>

                    <PricingPage plans={plans} />

                    <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm text-slate-600">
                        <span>Ready to start practicing?</span>
                        <Link
                            href="/courses"
                            className="font-semibold text-blue-700 hover:text-blue-800"
                        >
                            Browse practice courses
                        </Link>
                    </div>
                </div>
            </section>
        </LandingLayout>
    );
};

export default Packages;
