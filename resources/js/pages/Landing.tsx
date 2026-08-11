import { Head, Link } from '@inertiajs/react';
import LandingLayout from '@/layouts/landing-layout';

export default function Landing() {
    return (
        <LandingLayout>
            <Head title="Pass Your Canadian Driver's Knowledge Test" />

            <main className="mx-auto max-w-8xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
                {/* Hero */}
                <section className="grid gap-10 rounded-[2rem] bg-gradient-to-r from-blue-700 via-indigo-600 to-rose-500 p-8 shadow-xl md:grid-cols-2 md:items-center lg:p-14">
                    <div className="space-y-6 md:pr-4">
                        <h2 className="max-w-xl text-4xl leading-tight font-extrabold text-white lg:text-5xl">
                            Pass Your Canadian Driver’s Knowledge Test — Confidently
                        </h2>
                        <p className="mt-2 max-w-xl text-lg leading-8 text-blue-50">
                            Practice with official-style questions, clear explanations, and focused progress
                            tracking tailored to each province.
                        </p>

                        <ul className="mt-4 space-y-3 text-blue-50">
                            <li className="flex items-start gap-3">
                                <span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-indigo-700">✓</span>
                                <span>
                                    Trusted by thousands of learners across Canada
                                </span>
                            </li>
                        </ul>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <Link
                                href="/courses"
                                className="transform rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 shadow-md transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                            >
                                Start Practicing — It’s Free
                            </Link>
                            <Link
                                href="/packages"
                                className="rounded-lg border border-white/70 bg-white/10 px-6 py-3 text-white transition-all duration-200 hover:bg-white/20 hover:scale-105"
                            >
                                Upgrade to Premium
                            </Link>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-white/50 bg-white/95 p-6 shadow-xl backdrop-blur transition-transform duration-200 hover:-translate-y-1">
                        <div className="space-y-4">
                            <h3 className="text-xl font-semibold text-slate-900">What's included</h3>
                            <ul className="space-y-2 text-slate-700">
                                <li>Real exam-like simulation</li>
                                <li>Smart feedback & explanations</li>
                                <li>Up-to-date provincial questions for 2026</li>
                                <li>Progress tracking and weak-area reports</li>
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Why Choose Us */}
                <section className="mt-16 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
                    <h3 className="text-2xl font-bold text-slate-900">Why Choose Us</h3>
                    <p className="mt-3 text-slate-600">A focused, modern learning experience — not just rote memorization.</p>

                    <div className="mt-6 grid gap-6 md:grid-cols-2">
                        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                            <h4 className="font-semibold text-slate-900">Real Exam Environment</h4>
                            <p className="mt-2 text-slate-700">Our interface mirrors the feel of real exams so test day feels familiar.</p>
                        </div>

                        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                            <h4 className="font-semibold text-slate-900">Smart Feedback</h4>
                            <p className="mt-2 text-slate-700">Every wrong answer includes a clear explanation so you understand the rule.</p>
                        </div>

                        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                            <h4 className="font-semibold text-slate-900">Up-to-Date for 2026</h4>
                            <p className="mt-2 text-slate-700">Questions aligned with the latest provincial handbook updates.</p>
                        </div>

                        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                            <h4 className="font-semibold text-slate-900">Progress Tracking</h4>
                            <p className="mt-2 text-slate-700">Track weak areas and focus your study time where it matters.</p>
                        </div>
                    </div>
                </section>

                {/* Premium */}
                <section className="mt-16 rounded-[2rem] border border-indigo-200 bg-gradient-to-r from-indigo-100 via-blue-50 to-white p-8 shadow-sm sm:p-10">
                    <h3 className="text-2xl font-bold text-slate-900">Premium Version – Full Access</h3>
                    <p className="mt-3 text-slate-700">Upgrade for the full exam simulator and priority content updates.</p>

                    <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <p className="font-semibold text-slate-900">✓ 98% of premium members pass on the first attempt</p>
                            <p className="mt-1 text-slate-700">✓ Avoid retakes and extra fees</p>
                        </div>
                        <div>
                            <Link href="/packages" className="rounded-lg bg-indigo-700 px-6 py-3 text-white shadow transition-transform duration-200 hover:-translate-y-1 hover:bg-indigo-800">Upgrade Now</Link>
                        </div>
                    </div>
                </section>

                {/* Resources & Handbooks */}
                <section className="mt-16 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
                    <h3 className="text-2xl font-bold text-slate-900">Resources & Handbooks (All Provinces)</h3>
                    <p className="mt-3 text-slate-600">Official 2026 study materials and provincial guides.</p>

                    <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {[
                            { code: 'ON', name: 'Ontario', count: 8 },
                            { code: 'BC', name: 'British Columbia', count: 8 },
                            { code: 'AB', name: 'Alberta', count: 8 },
                            { code: 'QC', name: 'Quebec', count: 8 },
                            { code: 'MB', name: 'Manitoba', count: 8 },
                            { code: 'SK', name: 'Saskatchewan', count: 8 },
                            { code: 'NS', name: 'Nova Scotia', count: 8 },
                            { code: 'NB', name: 'New Brunswick', count: 8 },
                        ].map((province) => (
                            <div
                                key={province.code}
                                className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-2 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-100"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <div className="inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-bold tracking-[0.2em] text-violet-700 uppercase">
                                            {province.code}
                                        </div>
                                        <h4 className="mt-4 text-xl font-semibold text-slate-950">
                                            {province.name}
                                        </h4>
                                    </div>
                                    <div className="rounded-2xl bg-slate-100 p-3 text-slate-500 transition-all duration-200 group-hover:bg-violet-50 group-hover:text-violet-700 group-hover:scale-105">
                                        <svg
                                            viewBox="0 0 24 24"
                                            className="h-5 w-5"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M5 12h14" />
                                            <path d="m12 5 7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>

                                <div className="mt-6 space-y-3 text-sm text-slate-600">
                                    <div className="flex items-center gap-2">
                                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-emerald-500 text-[10px] text-emerald-600">✓</span>
                                        Public practice page
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm border border-violet-500 text-[10px] text-violet-600">▣</span>
                                        {province.count} course(s) available
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Pricing Comparison */}
                <section className="mt-16 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
                    <h3 className="text-2xl font-bold">Pricing Comparison</h3>

                    <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full table-fixed border-collapse text-left">
                            <thead>
                                <tr className="bg-gradient-to-r from-slate-100 to-slate-50">
                                    <th className="w-1/3 px-4 py-3">Feature</th>
                                    <th className="px-4 py-3">Free Version</th>
                                    <th className="px-4 py-3">Premium Pass</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-t">
                                    <td className="px-4 py-3">Question Bank</td>
                                    <td className="px-4 py-3">100 Questions</td>
                                    <td className="px-4 py-3">
                                        500+ Questions
                                    </td>
                                </tr>
                                <tr className="border-t bg-slate-50/80">
                                    <td className="px-4 py-3">Ads</td>
                                    <td className="px-4 py-3">Yes</td>
                                    <td className="px-4 py-3">No</td>
                                </tr>
                                <tr className="border-t">
                                    <td className="px-4 py-3">
                                        Exam Simulator
                                    </td>
                                    <td className="px-4 py-3">Limited</td>
                                    <td className="px-4 py-3">Unlimited</td>
                                </tr>
                                <tr className="border-t bg-slate-50/80">
                                    <td className="px-4 py-3">Cheat Sheets</td>
                                    <td className="px-4 py-3">No</td>
                                    <td className="px-4 py-3">Yes (PDF)</td>
                                </tr>
                                <tr className="border-t">
                                    <td className="px-4 py-3">Refund Policy</td>
                                    <td className="px-4 py-3">No</td>
                                    <td className="px-4 py-3">No refunds</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </LandingLayout>
    );
}
