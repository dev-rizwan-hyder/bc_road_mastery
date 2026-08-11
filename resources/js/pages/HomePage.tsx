import React from 'react';
import { Head } from '@inertiajs/react';
import {
    Check,
    Star,
    Users,
    Award,
    Clock,
    BookOpen,
    ChevronDown,
    Circle,
    ShieldCheck,
    Zap,
    MonitorSmartphone,
    ArrowUpRight,
    ArrowRight,
    PlayCircle,
    Sparkles,
} from 'lucide-react';
import LandingLayout from '@/layouts/landing-layout';
import PricingPage from '@/components/pricing-page';
import { Card3D, ScrollReveal3D, ParallexLayer } from '@/components/3d';
import { britishColumbia } from '@/routes';

// Disable Hero3DShape - Three.js causes bundle bloat (523KB)
// Use CSS 3D gradient fallback instead
// const Hero3DShape = lazy(() => import('@/components/3d/Hero3DShape'));
import {
    PUBLIC_PROVINCES,
} from '@/data/public-provinces';
import type { PremiumPlan } from '@/data/premium-plans';

const HomePage: React.FC<{ plans?: PremiumPlan[] }> = ({ plans }) => {
    const features = [
        {
            icon: Check,
            title: 'No Refund Policy',
            description:
                'All premium purchases are final and non-refundable once access is granted.',
        },
        {
            icon: BookOpen,
            title: '270+ Exam Questions',
            description:
                'Realistic practice questions that mirror the actual test',
        },
        {
            icon: Users,
            title: 'Expert Instructors',
            description:
                'Learn from certified driving instructors with years of experience',
        },
        {
            icon: Award,
            title: 'Proven Success',
            description: 'Over 50,000 successful drivers across Canada',
        },
        {
            icon: Clock,
            title: 'Flexible Learning',
            description: 'Study at your own pace with unlimited access',
        },
        {
            icon: Star,
            title: '5-Star Rated',
            description: 'Highest rated driver test prep platform in Canada',
        },
    ];

    const testimonials = [
        {
            name: 'Sarah Johnson',
            province: 'British Columbia',
            rating: 5,
            comment:
                'Passed my ICBC knowledge test on the first try! The practice questions were exactly like the real test.',
        },
        {
            name: 'Mike Chen',
            province: 'British Columbia',
            rating: 5,
            comment:
                'Excellent study materials. The road signs and rules drills helped me understand every scenario perfectly.',
        },
        {
            name: 'Emily Rodriguez',
            province: 'British Columbia',
            rating: 5,
            comment:
                'The personalized study plan kept me on track. Highly recommend to all new BC drivers!',
        },
    ];

    const provinceCards = PUBLIC_PROVINCES.map((province) => province.name);

    const practiceCards = [
        {
            title: 'Practice Test 1',
            level: 'Easy',
            questions: '20',
            accuracy: '94%',
        },
        {
            title: 'Practice Test 2',
            level: 'Easy',
            questions: '20',
            accuracy: '91%',
        },
        {
            title: 'Practice Test 3',
            level: 'Easy',
            questions: '20',
            accuracy: '96%',
        },
        {
            title: 'Practice Test 4',
            level: 'Hard',
            questions: '20',
            accuracy: '78%',
        },
        {
            title: 'Practice Test 5',
            level: 'Hard',
            questions: '20',
            accuracy: '82%',
        },
        {
            title: 'Road Sign Drill',
            level: 'Mixed',
            questions: '25',
            accuracy: '89%',
        },
    ];

    return (
        <LandingLayout>
            <Head title="Driver Test Preparation - Pass Your Driving Test with Confidence" />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.32),_transparent_34%),linear-gradient(125deg,_#020617_0%,_#0f172a_28%,_#1d4ed8_68%,_#2563eb_100%)] py-20 text-white sm:py-24 lg:py-32">
                <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.12),transparent_35%,rgba(255,255,255,0.08)_70%,transparent)]" />
                <div className="absolute -top-24 left-0 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
                <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-fuchsia-500/20 blur-3xl" />
                <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:18px_18px]" />

                <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8">
                    <div className="max-w-2xl">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold tracking-[0.24em] text-sky-100 uppercase backdrop-blur">
                            <Sparkles className="h-4 w-4" />
                            Trusted by new drivers in British Columbia
                        </div>

                        <h1 className="mb-6 text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
                            Pass your driving test
                            <span className="block bg-gradient-to-r from-sky-200 via-white to-sky-100 bg-clip-text text-transparent">
                                with confidence.
                            </span>
                        </h1>

                        <p className="mb-8 max-w-xl text-lg leading-8 text-slate-200 sm:text-xl">
                            Practice with realistic quiz questions, clear
                            explanations, and province-specific study paths that
                            make every session feel like real prep.
                        </p>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <a
                                href={britishColumbia()}
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100"
                            >
                                Start free practice
                                <ArrowRight className="h-4 w-4" />
                            </a>
                            <a
                                href="#choose-plan"
                                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-slate-900/30 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:border-sky-300 hover:bg-slate-900/50"
                            >
                                <PlayCircle className="h-4 w-4" />
                                View premium plans
                            </a>
                        </div>

                        <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-200">
                            {[
                                '270+ exam-style questions',
                                'Instant feedback',
                                'Study at your pace',
                            ].map((item) => (
                                <div
                                    key={item}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 backdrop-blur"
                                >
                                    <Check className="h-4 w-4 text-sky-300" />
                                    {item}
                                </div>
                            ))}
                        </div>

                        <div className="mt-10 grid gap-4 sm:grid-cols-3">
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                                <div className="text-2xl font-bold text-sky-200">
                                    50,000+
                                </div>
                                <div className="mt-1 text-sm text-slate-300">
                                    successful learners
                                </div>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                                <div className="text-2xl font-bold text-sky-200">
                                    1
                                </div>
                                <div className="mt-1 text-sm text-slate-300">
                                    British Columbia
                                </div>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                                <div className="text-2xl font-bold text-sky-200">
                                    98%
                                </div>
                                <div className="mt-1 text-sm text-slate-300">
                                    pass confidence rate
                                </div>
                            </div>
                        </div>
                    </div>

                <div className="relative mx-auto w-full max-w-xl">
                        <div className="absolute inset-6 rounded-[2rem] border border-white/15" />
                        <div
                            className="relative rounded-[2rem] border border-white/15 bg-slate-950/70 p-5 shadow-[0_30px_90px_-30px_rgba(2,6,23,0.95)] backdrop-blur-xl"
                            style={{ animation: 'float 6s ease-in-out infinite' }}
                        >
                            <div className="absolute inset-0 rounded-[1.4rem] bg-gradient-to-br from-blue-500 via-purple-500 to-blue-600 animate-pulse" />
                            <div className="relative rounded-[1.4rem] border border-white/10 bg-gradient-to-br from-slate-900/50 via-slate-800/50 to-blue-950/50 p-6 backdrop-blur">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-semibold tracking-[0.28em] text-sky-200 uppercase">
                                            Study dashboard
                                        </p>
                                        <h2 className="mt-2 text-2xl font-bold text-white">
                                            Your next quiz is ready
                                        </h2>
                                    </div>
                                    <div className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-sm font-semibold text-emerald-300">
                                        Live
                                    </div>
                                </div>

                                <div className="mt-6 rounded-[1.25rem] border border-white/10 bg-white/10 p-4">
                                    <div className="flex items-center justify-between text-sm text-slate-200">
                                        <span>Daily prep streak</span>
                                        <span className="font-semibold text-white">
                                            12 days
                                        </span>
                                    </div>
                                    <div className="mt-3 h-2 rounded-full bg-slate-800">
                                        <div className="h-2 w-4/5 rounded-full bg-gradient-to-r from-sky-400 to-cyan-300" />
                                    </div>
                                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                                            <div className="text-sm text-slate-400">
                                                Questions today
                                            </div>
                                            <div className="mt-2 text-2xl font-bold text-white">
                                                20
                                            </div>
                                        </div>
                                        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                                            <div className="text-sm text-slate-400">
                                                Accuracy
                                            </div>
                                            <div className="mt-2 text-2xl font-bold text-white">
                                                94%
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center gap-3 rounded-[1.2rem] border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-200">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500/20 text-sky-200">
                                        <BookOpen className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <div className="font-semibold text-white">
                                            Road signs & rules review
                                        </div>
                                        <div className="mt-1 text-slate-400">
                                            Fast, focused, exam-ready practice
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <style>{`
                    @keyframes float {
                        0%, 100% { transform: translateY(0px); }
                        50% { transform: translateY(-10px); }
                    }
                `}</style>
            </section>

            {/* Features */}
            <section className="bg-white py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <ScrollReveal3D className="mb-14 text-center" rotateX={40}>
                        <div className="mb-4 inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold tracking-[0.24em] text-slate-600 uppercase">
                            Built for real progress
                        </div>
                        <h2 className="mb-4 text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
                            Everything you need to succeed
                        </h2>
                        <p className="mx-auto max-w-2xl text-lg leading-8 text-slate-600 md:text-xl">
                            Our platform combines structured practice, guidance,
                            and clear explanations so every session moves you
                            closer to your license.
                        </p>
                    </ScrollReveal3D>
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {features.map((feature, index) => (
                            <ScrollReveal3D
                                key={feature.title}
                                rotateX={50}
                                rotateY={-15}
                                duration={1.2}
                                delay={index * 0.15}
                            >
                                <Card3D intensity={0.8}>
                                    <div className="group rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-8 text-center shadow-[0_20px_60px_-32px_rgba(15,23,42,0.35)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_80px_-35px_rgba(37,99,235,0.38)]">
                                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200 transition duration-300 group-hover:scale-105">
                                            <feature.icon className="h-8 w-8" />
                                        </div>
                                        <h3 className="mb-2 text-xl font-semibold text-slate-950">
                                            {feature.title}
                                        </h3>
                                        <p className="text-base leading-7 text-slate-600">
                                            {feature.description}
                                        </p>
                                    </div>
                                </Card3D>
                            </ScrollReveal3D>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-white py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto mb-14 max-w-4xl text-center">
                        <div className="mb-4 inline-flex rounded-full border border-blue-200 bg-white/80 px-4 py-2 text-sm font-semibold tracking-[0.24em] text-blue-700 uppercase shadow-sm backdrop-blur">
                            Smarter Prep
                        </div>
                        <h2 className="text-4xl font-bold tracking-tight text-slate-950 md:text-5xl">
                            Train smarter for your Canadian driving test, not
                            just harder.
                        </h2>
                        <p className="mt-5 text-lg leading-8 text-slate-600 md:text-xl">
                            Our practice system is designed to build real
                            understanding, not rote memorization.
                        </p>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        {[
                            {
                                title: 'Real test experience',
                                body: 'Practice with exam-style questions based directly on the official driver’s handbook, so you know exactly what to expect on test day.',
                            },
                            {
                                title: 'Always up to date',
                                body: 'We continuously rewrite and refresh questions to match the latest provincial rules, so you’re never studying outdated information.',
                            },
                            {
                                title: 'Built for your province',
                                body: 'Every question is tailored to your local driving laws and road conditions.',
                            },
                            {
                                title: 'Learn faster',
                                body: 'Our drill-based approach helps you retain information more effectively than simply rereading handbook chapters.',
                            },
                            {
                                title: 'Stay calm and confident',
                                body: 'A familiar interface and scoring system reduce test-day anxiety and eliminate guesswork.',
                            },
                            {
                                title: 'Study anywhere',
                                body: 'Practice on your desktop or mobile device and turn spare moments into real progress.',
                            },
                        ].map((item, index) => (
                            <article
                                key={item.title}
                                className="rounded-3xl border border-blue-100 bg-white/90 p-7 shadow-[0_20px_60px_-34px_rgba(15,23,42,0.45)] transition-transform duration-300 hover:-translate-y-1"
                            >
                                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-sm font-bold text-white shadow-lg shadow-blue-200">
                                    {String(index + 1).padStart(2, '0')}
                                </div>
                                <h3 className="mb-3 text-xl font-bold text-slate-950">
                                    {item.title}
                                </h3>
                                <p className="text-base leading-7 text-slate-600">
                                    {item.body}
                                </p>
                            </article>
                        ))}
                    </div>

                    <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                        <div className="rounded-[2rem] bg-slate-950 p-8 text-white shadow-[0_24px_80px_-40px_rgba(15,23,42,0.9)] md:p-10">
                            <div className="mb-6 inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.28em] text-blue-100 uppercase">
                                Know The Format
                            </div>
                            <h3 className="text-3xl font-bold md:text-4xl">
                                Know the test before you sit the test.
                            </h3>
                            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">
                                The knowledge test includes 40 questions: 20 on
                                road signs and 20 on rules of the road. It’s
                                available in 27 languages, has no time limit,
                                and results are provided immediately. A minimum
                                score of 80% is required to pass.
                            </p>
                            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {[
                                    ['40', 'Total questions'],
                                    ['20 + 20', 'Signs and rules split'],
                                    ['27', 'Available languages'],
                                    ['80%', 'Minimum passing score'],
                                ].map(([value, label]) => (
                                    <div
                                        key={label}
                                        className="rounded-2xl border border-white/10 bg-white/5 p-5"
                                    >
                                        <div className="text-2xl font-bold text-white">
                                            {value}
                                        </div>
                                        <div className="mt-1 text-sm tracking-[0.18em] text-slate-400 uppercase">
                                            {label}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-blue-100 bg-white p-8 shadow-[0_20px_60px_-34px_rgba(15,23,42,0.35)] md:p-10">
                            <div className="mb-5 inline-flex rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold tracking-[0.28em] text-blue-700 uppercase">
                                Practice With Purpose
                            </div>
                            <p className="text-lg leading-8 text-slate-700">
                                Using realistic practice tests helps bridge the
                                gap between studying and the real exam.
                                Randomized questions and clear answer
                                explanations build deeper understanding of
                                driving rules and concepts.
                            </p>
                            <div className="my-8 h-px bg-gradient-to-r from-blue-100 via-slate-200 to-transparent" />
                            <p className="text-base leading-7 text-slate-600">
                                For best results, combine practice tests with
                                the official driver’s handbook to ensure
                                complete and confident preparation.
                            </p>
                            <div className="mt-8 rounded-2xl bg-blue-50 px-5 py-4 text-sm leading-7 font-medium text-blue-900">
                                Better practice creates better recall, better
                                decisions, and a calmer test-day experience.
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="bg-white py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-14 text-center">
                        <ScrollReveal3D rotateX={40}>
                            <div>
                                <div className="mb-4 inline-flex rounded-full border border-blue-200 bg-white/80 px-4 py-2 text-sm font-semibold tracking-[0.24em] text-blue-700 uppercase shadow-sm backdrop-blur">
                                    Student success stories
                                </div>
                                <h2 className="mb-4 text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
                                    What our students say
                                </h2>
                                <p className="mx-auto max-w-2xl text-lg leading-8 text-slate-600 md:text-xl">
                                    Join thousands of new drivers who used our quizzes to
                                    build confidence and pass with clarity.
                                </p>
                            </div>
                        </ScrollReveal3D>
                    </div>
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        {testimonials.map((testimonial) => (
                            <div
                                key={testimonial.name}
                                className="rounded-[1.5rem] border border-slate-200 bg-white p-7 shadow-[0_24px_60px_-34px_rgba(15,23,42,0.35)]"
                            >
                                <div className="mb-4 flex">
                                    {[...Array(testimonial.rating)].map(
                                        (_, i) => (
                                            <Star
                                                key={i}
                                                className="h-5 w-5 fill-current text-yellow-400"
                                            />
                                        ),
                                    )}
                                </div>
                                <p className="mb-6 text-base leading-8 text-slate-600">
                                    “{testimonial.comment}”
                                </p>
                                <div className="flex items-center">
                                    <div className="mr-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                                        <span className="text-sm font-semibold text-blue-600">
                                            {testimonial.name
                                                .split(' ')
                                                .map((n) => n[0])
                                                .join('')}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-950">
                                            {testimonial.name}
                                        </p>
                                        <p className="text-sm text-slate-500">
                                            {testimonial.province}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-white py-8 sm:py-12 lg:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-[2rem] bg-[linear-gradient(180deg,#ffffff_0%,#f8fbff_100%)] px-6 py-10 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.35)] sm:px-10 lg:px-14 lg:py-14">
                        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
                            <div>
                                <div className="text-xs font-semibold tracking-[0.26em] text-blue-600 uppercase">
                                    Based On The Driver&apos;s Handbook
                                </div>
                                <h2 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 md:text-5xl">
                                    Always current, always local
                                </h2>
                                <div className="mt-10 space-y-8 text-slate-700">
                                    <div>
                                        <h3 className="text-xl font-semibold text-slate-950">
                                            Specific to your province
                                        </h3>
                                        <p className="mt-3 max-w-xl text-lg leading-8 text-slate-600">
                                            We rewrite every rule from your
                                            provincial handbook into clear
                                            questions, and update within days of
                                            any change so you&apos;re never
                                            memorizing yesterday&apos;s law.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="relative min-h-[360px] overflow-hidden sm:min-h-[430px]">
                                <div className="pointer-events-none absolute top-0 right-0 text-[72px] leading-none font-black text-transparent [-webkit-text-stroke:2px_#3b82f6] sm:text-[96px] lg:text-[116px]">
                                    2026
                                </div>

                                <div className="absolute top-10 right-0 w-full max-w-[26rem] rounded-[1.5rem] border border-slate-200 bg-white/95 p-4 shadow-[0_24px_60px_-34px_rgba(15,23,42,0.35)] backdrop-blur">
                                    <div className="grid grid-cols-2 gap-3">
                                        {provinceCards.map((name) => (
                                            <div
                                                key={name}
                                                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700"
                                            >
                                                <span>{name}</span>
                                                <Circle className="h-4 w-4 text-slate-300" />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="absolute bottom-0 left-0 w-full max-w-[16rem] rounded-[1.35rem] border border-slate-200 bg-white p-4 shadow-[0_20px_50px_-26px_rgba(15,23,42,0.38)]">
                                    <div className="text-sm font-semibold text-slate-950">
                                        Select your province/territory
                                    </div>
                                    <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-500">
                                        <span>Your province/territory</span>
                                        <ChevronDown className="h-4 w-4" />
                                    </div>
                                    <p className="mt-3 text-xs leading-5 text-slate-400">
                                        The province or territory where
                                        you&apos;ll be taking your official
                                        knowledge exam.
                                    </p>
                                    <button className="mt-4 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition-colors hover:bg-blue-700">
                                        Save settings
                                    </button>
                                </div>

                                <div className="absolute right-2 bottom-2 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-[0_18px_40px_-26px_rgba(15,23,42,0.45)]">
                                    <span className="text-lg text-yellow-400">
                                        ★
                                    </span>
                                    <span>
                                        Canada&apos;s #1 online driver training
                                        program
                                    </span>
                                </div>

                                <div className="pointer-events-none absolute top-[8.5rem] left-[12.5rem] hidden h-24 w-24 rounded-full border-2 border-yellow-400 lg:block" />
                                <div className="pointer-events-none absolute top-[10.3rem] left-[12rem] hidden h-px w-24 -rotate-[28deg] bg-yellow-400 lg:block" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-white py-8 sm:py-12 lg:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-[2rem] bg-white px-6 py-10 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.15)] sm:px-10 lg:px-14 lg:py-14">
                        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
                            <div>
                                <div className="text-xs font-semibold tracking-[0.26em] text-blue-600 uppercase">
                                    Know What To Expect
                                </div>
                                <h2 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 md:text-5xl">
                                    Confidence on tap, guesswork off
                                </h2>

                                <div className="mt-10 space-y-8 text-slate-700">
                                    <div>
                                        <h3 className="flex items-center gap-2 text-xl font-semibold text-slate-950">
                                            <Zap className="h-5 w-5 text-yellow-500" />
                                            Learn faster
                                        </h3>
                                        <p className="mt-3 max-w-xl text-lg leading-8 text-slate-600">
                                            Drill-based learning locks
                                            information in faster than rereading
                                            handbook chapters over and over.
                                        </p>
                                    </div>
                                    <div>
                                        <h3 className="flex items-center gap-2 text-xl font-semibold text-slate-950">
                                            <ShieldCheck className="h-5 w-5 text-blue-600" />
                                            Stay calmer
                                        </h3>
                                        <p className="mt-3 max-w-xl text-lg leading-8 text-slate-600">
                                            Familiar screens, familiar scoring,
                                            familiar pacing. Test-day nerves
                                            drop when nothing feels new.
                                        </p>
                                    </div>
                                    <div>
                                        <h3 className="flex items-center gap-2 text-xl font-semibold text-slate-950">
                                            <MonitorSmartphone className="h-5 w-5 text-slate-800" />
                                            Study anywhere
                                        </h3>
                                        <p className="mt-3 max-w-xl text-lg leading-8 text-slate-600">
                                            Use it on desktop or mobile and turn
                                            waiting time, commute gaps, and
                                            lunch breaks into real progress.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="relative min-h-[360px] overflow-hidden sm:min-h-[430px]">
                                <div className="absolute top-4 left-4 w-full max-w-[23rem] rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.26)]">
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                        {practiceCards.map((card) => (
                                            <article
                                                key={card.title}
                                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                                            >
                                                <div className="h-16 bg-[linear-gradient(135deg,#dbeafe_0%,#bfdbfe_40%,#93c5fd_100%)]" />
                                                <div className="p-3">
                                                    <div className="mb-2 inline-flex rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                                        {card.level}
                                                    </div>
                                                    <div className="text-sm font-semibold text-slate-900">
                                                        {card.title}
                                                    </div>
                                                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                                                        <span>
                                                            {card.questions}{' '}
                                                            questions
                                                        </span>
                                                        <span>
                                                            {card.accuracy}
                                                        </span>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                </div>

                                <div className="absolute top-12 right-0 rotate-[14deg] rounded-full border-[3px] border-slate-900 bg-yellow-300 px-6 py-5 text-center text-lg leading-5 font-black text-slate-900 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.45)]">
                                    Know what
                                    <br />
                                    to expect
                                </div>

                                <div className="absolute right-0 bottom-0 w-full max-w-[15rem] rounded-[1.35rem] border border-slate-200 bg-white p-4 shadow-[0_20px_50px_-26px_rgba(15,23,42,0.3)]">
                                    <div className="text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
                                        Your Passing Probability
                                    </div>
                                    <div className="mt-3 text-3xl font-black text-slate-950">
                                        32%
                                    </div>
                                    <p className="mt-2 text-xs leading-5 text-slate-500">
                                        Here&apos;s how your score on the next
                                        knowledge test is likely to look today.
                                    </p>
                                    <div className="mt-4 space-y-3 text-sm text-slate-600">
                                        {[
                                            ['Total', '32%'],
                                            ['Handbook', 'Completed'],
                                            ['Easy', '12/20'],
                                            ['Hard', '0/20'],
                                            ['Exam', '0/1'],
                                        ].map(([label, value]) => (
                                            <div
                                                key={label}
                                                className="flex items-center justify-between"
                                            >
                                                <span>{label}</span>
                                                <span className="font-semibold text-slate-900">
                                                    {value}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                    <a
                                        href="#provinces"
                                        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
                                    >
                                        More on passing probability
                                        <ArrowUpRight className="h-4 w-4" />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="choose-plan" className="scroll-mt-24 bg-white py-24 text-slate-950">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-12 text-center">
                        <div className="mb-4 inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold tracking-[0.24em] text-slate-700 uppercase">
                            Premium access
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
                            Choose your British Columbia premium plan
                        </h2>
                        <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-slate-600 md:text-xl">
                            Unlock deeper practice, more questions, and a faster
                            path to exam readiness.
                        </p>
                    </div>
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-3 shadow-[0_24px_70px_-36px_rgba(15,23,42,0.08)] sm:p-6 lg:p-8">
                        <PricingPage plans={plans} />
                    </div>
                </div>
            </section>
        </LandingLayout>
    );
};

export default HomePage;
