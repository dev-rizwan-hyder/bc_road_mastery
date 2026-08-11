import { Head, Link } from '@inertiajs/react';

export default function Province({ code }: any) {
    const provinces: Record<string, any> = {
        on: {
            name: 'Ontario',
            headline: 'Start Your FREE 2026 ON Practice Test Now',
            body: `To get an Ontario G1 Learner's License, you must be at least 16 and pass a two-part written test on road signs and rules. After passing, you must hold the G1 for a minimum of 8-12 months before taking a road test for the next license level. The test costs $158.25, and the official handbook provides study material. The test uses the same scoring as the real exam, ensuring familiarity with the format.`,
        },
        bc: {
            name: 'British Columbia',
            headline: 'Start Your FREE 2026 BC Practice Test Now',
            body: `Practice official ICBC-style questions covering road signs, rules and safe driving practices. Our tests mirror the provincial format so you understand the timing, scoring and question styles you will face on exam day.`,
        },
        ab: {
            name: 'Alberta',
            headline: 'Start Your FREE 2026 AB Practice Test Now',
            body: `Prepare with Alberta-specific questions aligned to the 2026 Driver's Guide. Simulated tests help you master rules, signs and driving scenarios so you're ready for the licensed exam format.`,
        },
        qc: {
            name: 'Quebec',
            headline: 'Start Your FREE 2026 QC Practice Test Now',
            body: `Study Quebec's SAAQ-style questions and exam format. Our practice tests present bilingual-friendly items and explanations based on the 2026 handbook updates.`,
        },
        mb: {
            name: 'Manitoba',
            headline: 'Start Your FREE 2026 MB Practice Test Now',
            body: `Practice Manitoba's official-style questions drawn from the 2026 Driver's Handbook. Tests simulate the real exam and build confidence in signs, rules and penalties.`,
        },
        sk: {
            name: 'Saskatchewan',
            headline: 'Start Your FREE 2026 SK Practice Test Now',
            body: `Get Saskatchewan-specific practice that covers provincial rules, road signs and safe driving guidelines. Our exam simulator matches the real testing style for better preparation.`,
        },
        ns: {
            name: 'Nova Scotia',
            headline: 'Start Your FREE 2026 NS Practice Test Now',
            body: `Study Nova Scotia's handbook-backed questions with instant explanations and practice tests that mirror provincial scoring and format.`,
        },
        nb: {
            name: 'New Brunswick',
            headline: 'Start Your FREE 2026 NB Practice Test Now',
            body: `Practice New Brunswick-style questions and gain familiarity with the provincial testing format, signs and rules using our 2026-aligned question bank.`,
        },
    };

    const key = String(code || '').toLowerCase();
    const info = provinces[key] ?? { name: code };
    const slugify = (s: string) =>
        s
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    const slug = slugify(info.name || String(code || ''));
    const title =
        info.headline ?? `Start Your FREE 2026 ${info.name} Practice Test Now`;
    const body =
        info.body ??
        `Start practicing for the ${info.name} driver's knowledge test with realistic questions based on the 2026 official handbook. Our practice tests simulate the real exam environment so you'll be prepared on test day.`;

    return (
        <div className="mx-auto max-w-4xl p-8">
            <Head title={`${info.name} — DriveTestPrep`} />

            <header className="mb-6">
                <h1 className="text-3xl font-extrabold">{title}</h1>
                <p className="mt-3 text-gray-700">{body}</p>
            </header>

            <section className="grid gap-6 md:grid-cols-2">
                <div className="rounded-lg border p-6">
                    <h2 className="text-xl font-semibold">How it works</h2>
                    <ul className="mt-3 list-inside list-disc text-gray-700">
                        <li>
                            Real exam-like simulations matching provincial
                            format
                        </li>
                        <li>Instant feedback with clear explanations</li>
                        <li>Track progress and weak areas</li>
                    </ul>
                </div>

                <div className="rounded-lg border p-6">
                    <h2 className="text-xl font-semibold">Get started</h2>
                    <div className="mt-4 flex gap-3">
                        <Link
                            href={`/courses?province=${slug}`}
                            className="rounded bg-green-600 px-4 py-2 text-white"
                        >
                            Start Free Practice
                        </Link>
                        <Link
                            href="/packages"
                            className="rounded border px-4 py-2"
                        >
                            Upgrade to Premium
                        </Link>
                    </div>
                </div>
            </section>

            {/* Pricing / Plans similar to landing */}
            <section className="mt-16">
                <h3 className="text-2xl font-bold">Choose a plan</h3>
                <p className="mt-2 text-gray-700">
                    Pick a plan that suits your schedule — try free practice or
                    upgrade for the full simulator.
                </p>

                <div className="mt-8 grid gap-6 md:grid-cols-3">
                    <div className="rounded-lg border bg-white p-6">
                        <div className="text-sm text-gray-500">
                            {info.name.toUpperCase()}
                        </div>
                        <h4 className="mt-2 text-xl font-semibold">
                            7-Day Express
                        </h4>
                        <p className="mt-2 text-gray-600">
                            The focused, no-fluff prep plan
                        </p>

                        <div className="mt-4 flex items-baseline gap-3">
                            <div className="text-2xl font-bold text-red-500">
                                $39
                            </div>
                            <div className="text-sm text-gray-500 line-through">
                                $49
                            </div>
                            <div className="ml-auto text-sm font-medium text-green-600">
                                Save $10
                            </div>
                        </div>

                        <div className="mt-6">
                            <Link
                                href={`/courses?province=${slug}`}
                                className="block w-full rounded bg-blue-600 px-4 py-2 text-center text-white"
                            >
                                Start Practicing Now →
                            </Link>
                        </div>

                        <ul className="mt-4 space-y-2 text-sm text-gray-600">
                            <li>No refunds after purchase</li>
                            <li>All exam-like questions for {info.name}</li>
                            <li>Limited exam simulators</li>
                        </ul>
                    </div>

                    <div className="rounded-lg border bg-white p-6 shadow-lg">
                        <div className="absolute -mt-10 ml-4 inline-block rounded-full bg-yellow-300 px-3 py-1 text-xs font-medium">
                            Best value
                        </div>
                        <div className="text-sm text-gray-500">
                            {info.name.toUpperCase()}
                        </div>
                        <h4 className="mt-6 text-xl font-semibold">
                            30-Day All-Access
                        </h4>
                        <p className="mt-2 text-gray-600">
                            Learn at your pace — our most popular plan
                        </p>

                        <div className="mt-4 flex items-baseline gap-3">
                            <div className="text-2xl font-bold text-red-500">
                                $59
                            </div>
                            <div className="text-sm text-gray-500 line-through">
                                $75
                            </div>
                            <div className="ml-auto text-sm font-medium text-green-600">
                                Save $16
                            </div>
                        </div>

                        <div className="mt-6">
                            <Link
                                href="/packages"
                                className="block w-full rounded bg-blue-600 px-4 py-2 text-center text-white"
                            >
                                Start Practicing Now →
                            </Link>
                        </div>

                        <ul className="mt-4 space-y-2 text-sm text-gray-600">
                            <li>No refunds after purchase</li>
                            <li>All exam-like questions for {info.name}</li>
                            <li>Unlimited exam simulators</li>
                        </ul>
                    </div>

                    <div className="rounded-lg border bg-white p-6">
                        <div className="text-sm text-gray-500">
                            {info.name.toUpperCase()}
                        </div>
                        <h4 className="mt-2 text-xl font-semibold">
                            Lifetime Unlimited
                        </h4>
                        <p className="mt-2 text-gray-600">
                            One-time payment, never pay again
                        </p>

                        <div className="mt-4 flex items-baseline gap-3">
                            <div className="text-2xl font-bold">$159</div>
                        </div>

                        <div className="mt-6">
                            <Link
                                href="/packages"
                                className="block w-full rounded bg-blue-600 px-4 py-2 text-center text-white"
                            >
                                Start Practicing Now →
                            </Link>
                        </div>

                        <ul className="mt-4 space-y-2 text-sm text-gray-600">
                            <li>No refunds after purchase</li>
                            <li>All exam-like questions for {info.name}</li>
                            <li>Unlimited exam simulators + family sharing</li>
                        </ul>
                    </div>
                </div>
            </section>
        </div>
    );
}
