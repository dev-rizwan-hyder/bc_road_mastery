import { Head } from '@inertiajs/react';
import LandingLayout from '@/layouts/landing-layout';

export default function Refund() {
    return (
        <LandingLayout>
            <Head title="No Refund Policy" />

            <div className="bg-white py-20">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-8">
                        <div className="inline-flex rounded-full bg-red-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-red-700">
                            No Refund Policy
                        </div>
                        <h1 className="mt-4 text-4xl font-bold text-slate-950">All premium purchases are final.</h1>
                        <p className="mt-4 text-lg leading-8 text-slate-600">
                            DriverTests premium plans are digital-access products. Once access is granted, all purchases are final and non-refundable.
                        </p>
                    </div>

                    <div className="space-y-6 rounded-3xl border border-slate-200 bg-slate-50 p-8 text-slate-700">
                        <section>
                            <h2 className="text-xl font-semibold text-slate-950">What this means</h2>
                            <p className="mt-2 leading-7">
                                We do not provide refunds, credits, or partial refunds for 7-Day Express, 30-Day All-Access, or Lifetime Unlimited plans after purchase.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-950">Before you buy</h2>
                            <p className="mt-2 leading-7">
                                Review the plan details, province selection, and billing information carefully before completing checkout. Timed plans expire automatically at the end of their access window and require a new purchase for renewed access.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-950">Billing issues</h2>
                            <p className="mt-2 leading-7">
                                If you believe you were charged in error or there is a technical billing issue, contact support so we can review the transaction. This review does not change the no-refund policy, but it allows us to investigate duplicate or unauthorized charges.
                            </p>
                        </section>
                    </div>
                </div>
            </div>
        </LandingLayout>
    );
}