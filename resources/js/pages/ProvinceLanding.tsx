import { Head } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    BookOpen,
    Check,
    Crown,
    Lock,
    ShieldCheck,
    Users,
} from 'lucide-react';
import React from 'react';
import PricingPage from '@/components/pricing-page';
import LandingLayout from '@/layouts/landing-layout';
import type { PremiumPlan } from '@/data/premium-plans';

interface ProvinceLandingProps {
    province: {
        name: string;
        slug: string;
        code: string;
        description?: string;
    };
    freeQuizzes: Array<{
        id: number;
        title: string;
        completed: boolean;
        locked: boolean;
        lockReason: 'completed' | null;
    }>;
    premiumQuizzes: Array<{
        id: number;
        title: string;
        description: string;
        questionTarget: number;
        durationMinutes: number;
        locked: boolean;
        lockReason: 'premium' | 'province' | null;
    }>;
    rulesQuizzes?: Array<{
        id: number;
        title: string;
        description: string;
        questionTarget: number;
        durationMinutes: number;
        locked: boolean;
        lockReason: 'premium' | 'province' | null;
    }>;
    freeQuizRemaining: number | null;
    isAuthenticated: boolean;
    isPremiumUser: boolean;
    provinceAccessLocked: boolean;
    assignedProvince: {
        name: string;
        slug: string;
    } | null;
    plans?: PremiumPlan[];
}

/** Public URLs under /images/province-dl — one specimen image per province we have assets for. */
const PROVINCE_DL_IMAGE: Record<string, string> = {
    ontario: '/images/province-dl/ontario.png',
    quebec: '/images/province-dl/quebec.png',
    'british-columbia': '/images/province-dl/british-columbia.png',
    alberta: '/images/province-dl/alberta.png',
    saskatchewan: '/images/province-dl/saskatchewan.png',
    manitoba: '/images/province-dl/manitoba.png',
};

const PROVINCE_EXAM_GUIDE: Record<
    string,
    {
        heading: string;
        intro: string[];
        bullets?: string[];
        closing: string;
        highlights: string[];
    }
> = {
    'british-columbia': {
        heading: 'Start Your FREE 2026 British Columbia Practice Test',
        intro: [
            "British Columbia uses a graduated licensing system. New drivers begin with a Class 7L (Learner's Licence), progress to a Class 7N (Novice Licence), and finally earn a full Class 5 licence.",
            "You can apply for your learner's licence at age 16. To pass the knowledge test, you must correctly answer at least 40 out of 50 multiple-choice questions. The test typically takes about 25 minutes, and around 20% of questions focus on road signs. You can skip questions up to two times during the test.",
            "The official test is available in 11 languages and is based on ICBC's Learn to Drive Smart guide.",
        ],
        closing:
            'Our 2026 practice tests mirror the real exam and help you prepare with up-to-date, realistic questions.',
        highlights: [
            'Class 7L to Class 5 path',
            '40/50 to pass',
            'About 25 minutes',
            '11 languages',
        ],
    },
    alberta: {
        heading: 'Start Your FREE 2026 Alberta Practice Test',
        intro: [
            "Before getting your Class 7 learner's licence in Alberta, you must pass a knowledge test covering traffic laws and safe driving practices.",
            "The official test includes 30 multiple-choice questions, completed on a computer at any registry office (no appointment required). You'll have up to 60 minutes, and you need at least 25 correct answers to pass.",
            "If you don't pass, you must wait 24 hours before retaking the test. After passing both the knowledge and vision tests, you'll pay an additional fee to receive your licence card.",
        ],
        closing:
            'Our updated 2026 practice tests help you prepare confidently from home and get ready for your next step - the road test.',
        highlights: [
            '30 questions',
            '60 minute limit',
            '25 correct to pass',
            '24-hour retake wait',
        ],
    },
    manitoba: {
        heading: 'Start Your FREE 2026 Manitoba Practice Test',
        intro: [
            'To obtain a Class 5 licence in Manitoba, you must pass a 40-question knowledge test.',
        ],
        bullets: ['Road signs', 'Rules of the road'],
        closing:
            'You must answer at least 16 questions correctly in each section, for a total passing score of 80%. The test is computer-based, timed at 30 minutes, and costs $10. Our practice tests are designed to match the real exam and help you succeed on your first attempt.',
        highlights: [
            '40 questions',
            '2 sections',
            '80% passing score',
            '30 minute limit',
        ],
    },
    ontario: {
        heading: 'Start Your FREE 2026 Ontario Practice Test',
        intro: [
            "To get your Ontario G1 learner's licence, you must be at least 16 years old and pass a written test covering:",
        ],
        bullets: ['Road signs', 'Rules of the road'],
        closing:
            "After passing, you must hold your G1 for 8-12 months before taking your next road test. The test fee is $158.25, and all questions are based on the official driver's handbook. Our practice tests follow the same format and scoring system, helping you build confidence and familiarity before your real exam.",
        highlights: [
            'Minimum age 16',
            'G1 first stage',
            '$158.25 test fee',
            '8-12 month hold period',
        ],
    },
    quebec: {
        heading: 'Start Your FREE 2026 Quebec Practice Test',
        intro: [
            "In Quebec, you must complete Phase 1 of the driving course before obtaining a Class 5 learner's licence.",
            'This includes:',
        ],
        bullets: [
            'Four modules with in-class theory sessions',
            'Self-study components',
            'A knowledge test administered by your driving school',
        ],
        closing:
            "Once completed, you can receive your learner's licence and begin driving with a qualified supervisor. Our practice tests are ideal for preparing for the learner's test, driver's test, and refresher exams - all of which share the same written format.",
        highlights: [
            'Phase 1 required',
            '4 theory modules',
            'School-administered knowledge test',
            'Class 5 learner path',
        ],
    },
    saskatchewan: {
        heading: 'Start Your FREE 2026 Saskatchewan Practice Test',
        intro: [
            "Saskatchewan's Graduated Driver Licensing (GDL) program begins with a Class 7 learner's licence.",
            'To qualify, you must pass:',
        ],
        bullets: [
            'A written knowledge test',
            'A road signs test',
            'A vision test',
        ],
        closing:
            "Both knowledge tests are computer-based and require a minimum score of 80%. Each test costs $25 per attempt. Our practice tests are designed to help you prepare for both exams using questions based on the official Saskatchewan Driver's Handbook.",
        highlights: [
            'Class 7 learner stage',
            'Knowledge plus signs tests',
            '80% minimum score',
            '$25 per attempt',
        ],
    },
    'new-brunswick': {
        heading: 'Start Your FREE 2026 New Brunswick Practice Test',
        intro: [
            'Getting your licence in New Brunswick starts with passing the official knowledge test.',
            'Our free 2026 practice tests are built to reflect the real exam, helping you learn traffic rules, understand road signs, and improve your chances of passing on your first try.',
        ],
        closing:
            'Study smarter, stay up to date, and get on the road faster with confidence.',
        highlights: [
            'Official knowledge test prep',
            'Traffic rules review',
            'Road signs coverage',
            'First-try confidence',
        ],
    },
    'nova-scotia': {
        heading: 'Start Your FREE 2026 Nova Scotia Practice Test',
        intro: [
            "In Nova Scotia, new drivers begin by earning a Learner's Licence before progressing through the graduated licensing system toward a full Class 5 licence.",
            'To get started, you must pass a written knowledge test based on Nova Scotia road rules, safe driving practices, and traffic signs.',
            'The official test is completed at Registry of Motor Vehicles locations and is designed to make sure you understand the rules before moving on to supervised driving.',
        ],
        closing:
            'Our updated 2026 practice tests help you study with realistic questions, strengthen weak areas, and prepare with more confidence before taking the real exam.',
        highlights: [
            'Learner to Class 5 path',
            'Road rules and signs focus',
            'Registry testing process',
            '2026 realistic practice prep',
        ],
    },
};

const ProvinceLanding: React.FC<ProvinceLandingProps> = ({
    province,
    freeQuizzes,
    premiumQuizzes,
    rulesQuizzes = [],
    isPremiumUser,
    provinceAccessLocked,
    assignedProvince,
    plans,
}) => {
    const dlImageSrc = PROVINCE_DL_IMAGE[province.slug] ?? null;
    const examGuide = PROVINCE_EXAM_GUIDE[province.slug] ?? null;
    const assignedProvinceHref = assignedProvince
        ? `/province/${assignedProvince.slug}`
        : null;
    const provinceLockMessage = assignedProvince
        ? `Your premium package is assigned to ${assignedProvince.name}.`
        : 'Your premium package is assigned to another province.';
    const nextFreeQuiz = freeQuizzes.find((quiz) => !quiz.completed) || freeQuizzes[0];
    const startFreeHref = nextFreeQuiz
        ? `/quiz/${nextFreeQuiz.id}`
        : '#choose-plan';
    const primaryHeroHref = isPremiumUser
        ? '#premium-practice-quizzes'
        : freeQuizzes.length
          ? startFreeHref
          : '#free-practice-quizzes';
    const features = [
        {
            icon: Check,
            title: 'Province-Specific Questions',
            description: `Practice with ${province.name} specific driving test questions and scenarios`,
        },
        {
            icon: BookOpen,
            title: 'Comprehensive Study Guide',
            description: `Complete ${province.name} driver's handbook and study materials`,
        },
        {
            icon: Users,
            title: 'Expert Support',
            description:
                'Get help from certified driving instructors familiar with local requirements',
        },
        {
            icon: Award,
            title: 'No Refund Policy',
            description:
                'All premium purchases are final and non-refundable once access is granted.',
        },
    ];

    const stats = [
        { label: 'Practice Questions', value: '270+' },
        { label: 'Success Rate', value: '98%' },
        { label: 'Local Students', value: '5,000+' },
        { label: 'Years of Experience', value: '10+' },
    ];

    return (
        <LandingLayout>
            <Head
                title={`${province.name} Driver Test Preparation - Pass Your Driving Test`}
            />

            <section className="bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.22),_transparent_34%),linear-gradient(180deg,#eff6ff_0%,#ffffff_100%)] py-20 text-slate-950">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                        <div>
                            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                                <span className="text-slate-900">
                                    {province.code}
                                </span>
                            </div>

                            <h1 className="mb-6 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                                {province.name} Driver Test
                                <span className="block bg-gradient-to-r from-sky-500 via-slate-900 to-slate-900 bg-clip-text text-transparent">
                                    Preparation made simple.
                                </span>
                            </h1>

                            <p className="max-w-2xl text-lg leading-8 text-slate-700 sm:text-xl">
                                Ace your {province.name} driving test with
                                realistic practice, clear explanations, and a
                                study path built for your province.
                            </p>

                            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                                <a
                                    href={primaryHeroHref}
                                    className="inline-flex items-center justify-center rounded-full bg-slate-900 px-8 py-4 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-800"
                                >
                                    {isPremiumUser
                                        ? 'Open premium quizzes'
                                        : 'Start free practice'}
                                </a>
                                <a
                                    href={
                                        provinceAccessLocked &&
                                        assignedProvinceHref
                                            ? `${assignedProvinceHref}#premium-practice-quizzes`
                                            : isPremiumUser
                                              ? '/premium-dashboard'
                                              : '#choose-plan'
                                    }
                                    className="inline-flex items-center justify-center rounded-full border border-slate-900/10 bg-white px-8 py-4 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-50"
                                >
                                    {isPremiumUser
                                        ? 'Premium dashboard'
                                        : provinceAccessLocked
                                          ? 'Open premium province'
                                          : 'See plans'}
                                </a>
                            </div>

                            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                                {[
                                    `${freeQuizzes.length} free practice quizzes`,
                                    `${premiumQuizzes.length} premium quizzes`,
                                    'Province-specific content',
                                ].map((label) => (
                                    <div
                                        key={label}
                                        className="rounded-3xl border border-slate-200 bg-white/90 px-5 py-4 text-sm text-slate-700 shadow-sm"
                                    >
                                        {label}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-xl">
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-sky-100 px-4 py-2 text-xs font-semibold tracking-[0.24em] text-sky-700 uppercase">
                                Province test readiness
                            </div>
                            <p className="text-sm leading-7 text-slate-600">
                                Practice tests match {province.name} exam style,
                                scoring, and language requirements so you can
                                build confidence as you prepare.
                            </p>
                            <div className="mt-8 space-y-4">
                                <div className="rounded-3xl bg-slate-50 p-4">
                                    <div className="text-sm font-semibold text-slate-900">
                                        Real exam format
                                    </div>
                                    <p className="mt-2 text-sm text-slate-600">
                                        Questions built for {province.name}{' '}
                                        licensing rules.
                                    </p>
                                </div>
                                <div className="rounded-3xl bg-slate-50 p-4">
                                    <div className="text-sm font-semibold text-slate-900">
                                        Instant feedback
                                    </div>
                                    <p className="mt-2 text-sm text-slate-600">
                                        Learn from every question with clear
                                        explanations.
                                    </p>
                                </div>
                                <div className="rounded-3xl bg-slate-50 p-4">
                                    <div className="text-sm font-semibold text-slate-900">
                                        Flexible study
                                    </div>
                                    <p className="mt-2 text-sm text-slate-600">
                                        Practice at your own pace on desktop or
                                        mobile.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="free-practice-quizzes" className="bg-white py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">
                            Start With Free Practice Quizzes
                        </h2>
                        <p className="mx-auto max-w-2xl text-xl text-gray-600">
                            Free {province.name} quizzes are available without a
                            premium subscription.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        {freeQuizzes.map((quiz) => {
                            const isCompleted = quiz.lockReason === 'completed';
                            const href = !quiz.locked
                                ? `/quiz/${quiz.id}`
                                : undefined;
                            const statusLabel = isCompleted
                                ? 'Completed'
                                : 'Free quiz';
                            const statusClass = isCompleted
                                ? 'bg-green-100 text-green-700'
                                : 'bg-blue-100 text-blue-700';
                            const content = (
                                <>
                                    <div className="mb-4 flex items-center justify-center gap-2">
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold tracking-[0.16em] uppercase ${statusClass}`}
                                        >
                                            {isCompleted ? (
                                                <Check className="h-3.5 w-3.5" />
                                            ) : null}
                                            {statusLabel}
                                        </span>
                                    </div>
                                    <h3 className="mb-3 text-2xl font-bold text-gray-900">
                                        {quiz.title}
                                    </h3>
                                    <p className="text-gray-600">
                                        {isCompleted
                                            ? 'You have completed this quiz. Retake it to practice again.'
                                            : `Start this ${province.name} practice quiz without premium access.`}
                                    </p>
                                    <div className="mt-6 inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white">
                                        {isCompleted ? 'Retake quiz' : 'Start quiz'}
                                    </div>
                                </>
                            );

                            if (!href) {
                                return (
                                    <div
                                        key={quiz.id}
                                        className="rounded-2xl border border-gray-200 bg-gray-50 p-8 text-center opacity-80 shadow-sm"
                                    >
                                        {content}
                                    </div>
                                );
                            }

                            return (
                                <a
                                    key={quiz.id}
                                    href={href}
                                    className="rounded-2xl border border-blue-100 bg-blue-50 p-8 text-center shadow-sm transition-colors hover:border-blue-300 hover:bg-white"
                                >
                                    {content}
                                </a>
                            );
                        })}
                    </div>
                </div>
            </section>

            {premiumQuizzes.length > 0 && (
                <section
                    id="premium-practice-quizzes"
                    className="scroll-mt-24 bg-[linear-gradient(180deg,#ecfeff_0%,#f8fbff_100%)] py-20"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mb-12 flex flex-col gap-5 text-center lg:flex-row lg:items-end lg:justify-between lg:text-left">
                            <div>
                                <div
                                    className={`mb-4 inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-xs font-bold tracking-[0.22em] uppercase shadow-sm ${
                                        isPremiumUser
                                            ? 'border-cyan-200 text-cyan-700'
                                            : 'border-amber-200 text-amber-700'
                                    }`}
                                >
                                    {isPremiumUser ? (
                                        <Crown className="h-4 w-4" />
                                    ) : (
                                        <Lock className="h-4 w-4" />
                                    )}
                                    {isPremiumUser
                                        ? 'Premium access active'
                                        : provinceAccessLocked
                                          ? 'Province access locked'
                                          : 'Premium quizzes locked'}
                                </div>
                                <h2 className="text-3xl font-bold text-slate-950 md:text-4xl">
                                    Premium {province.name} Practice Quizzes
                                </h2>
                                <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
                                    {isPremiumUser
                                        ? `Your subscription unlocks the full premium practice set for ${province.name}. Choose any quiz below to continue.`
                                        : provinceAccessLocked
                                          ? provinceLockMessage
                                          : `Upgrade to unlock the full premium practice set for ${province.name}.`}
                                </p>
                            </div>
                            <a
                                href={
                                    provinceAccessLocked && assignedProvinceHref
                                        ? `${assignedProvinceHref}#premium-practice-quizzes`
                                        : isPremiumUser
                                          ? '/premium-dashboard'
                                          : '#choose-plan'
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                            >
                                {isPremiumUser ? (
                                    <ShieldCheck className="h-5 w-5" />
                                ) : (
                                    <Lock className="h-5 w-5" />
                                )}
                                {isPremiumUser
                                    ? 'View premium dashboard'
                                    : provinceAccessLocked
                                      ? 'Open assigned province'
                                      : 'Unlock premium'}
                            </a>
                        </div>

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                            {premiumQuizzes.map((quiz) => {
                                const locked = quiz.locked || !isPremiumUser;
                                const lockedByProvince =
                                    quiz.lockReason === 'province' ||
                                    provinceAccessLocked;

                                return (
                                    <a
                                        key={quiz.id}
                                        href={
                                            lockedByProvince &&
                                            assignedProvinceHref
                                                ? `${assignedProvinceHref}#premium-practice-quizzes`
                                                : locked
                                                  ? '#choose-plan'
                                                  : `/quiz/${quiz.id}`
                                        }
                                        className={`group rounded-2xl border bg-white p-6 shadow-[0_24px_70px_-44px_rgba(15,23,42,0.45)] transition hover:-translate-y-1 ${
                                            locked
                                                ? 'border-amber-200 hover:border-amber-300'
                                                : 'border-cyan-100 hover:border-cyan-300'
                                        }`}
                                    >
                                        <div className="mb-5 flex items-center justify-between gap-3">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold tracking-[0.16em] uppercase ${
                                                    locked
                                                        ? 'bg-amber-50 text-amber-700'
                                                        : 'bg-cyan-50 text-cyan-700'
                                                }`}
                                            >
                                                {locked ? (
                                                    <Lock className="h-3.5 w-3.5" />
                                                ) : (
                                                    <Crown className="h-3.5 w-3.5" />
                                                )}
                                                {lockedByProvince
                                                    ? 'Province locked'
                                                    : locked
                                                      ? 'Locked'
                                                      : 'Premium'}
                                            </span>
                                            {locked ? (
                                                <Lock className="h-5 w-5 text-amber-500" />
                                            ) : (
                                                <ArrowRight className="h-5 w-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-cyan-600" />
                                            )}
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-950">
                                            {quiz.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-slate-600">
                                            {quiz.description}
                                        </p>
                                        <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                                            <div className="rounded-xl bg-slate-50 px-3 py-2">
                                                <div className="font-bold text-slate-950">
                                                    {quiz.questionTarget}
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    Questions
                                                </div>
                                            </div>
                                            <div className="rounded-xl bg-slate-50 px-3 py-2">
                                                <div className="font-bold text-slate-950">
                                                    {quiz.durationMinutes} min
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    Timer
                                                </div>
                                            </div>
                                        </div>
                                        <div
                                            className={`mt-5 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
                                                locked
                                                    ? 'bg-slate-950 text-white group-hover:bg-blue-700'
                                                    : 'bg-cyan-600 text-white group-hover:bg-cyan-700'
                                            }`}
                                        >
                                            {locked && (
                                                <Lock className="h-4 w-4" />
                                            )}
                                            {lockedByProvince
                                                ? 'Open assigned province'
                                                : locked
                                                  ? 'Unlock premium'
                                                  : 'Start quiz'}
                                        </div>
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}
            {rulesQuizzes.length > 0 && (
                <section
                    id="rules-quizzes"
                    className="scroll-mt-24 bg-[linear-gradient(180deg,#f5f3ff_0%,#faf9ff_100%)] py-20 border-t border-purple-100"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mb-12 flex flex-col gap-5 text-center lg:flex-row lg:items-end lg:justify-between lg:text-left">
                            <div>
                                <div
                                    className={`mb-4 inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-xs font-bold tracking-[0.22em] uppercase shadow-sm ${
                                        isPremiumUser
                                            ? 'border-purple-200 text-purple-700'
                                            : 'border-amber-200 text-amber-700'
                                    }`}
                                >
                                    {isPremiumUser ? (
                                        <Crown className="h-4 w-4 text-purple-600" />
                                    ) : (
                                        <Lock className="h-4 w-4 text-amber-600" />
                                    )}
                                    {isPremiumUser
                                        ? 'Premium rules unlocked'
                                        : provinceAccessLocked
                                          ? 'Province access locked'
                                          : 'Premium rules locked'}
                                </div>
                                <h2 className="text-3xl font-bold text-slate-950 md:text-4xl">
                                    {province.name} Rules & Regulations
                                </h2>
                                <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
                                    Master the traffic laws, speed limits, demerit points, and road rules specific to {province.name}.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {rulesQuizzes.map((quiz) => {
                                const locked = quiz.locked || !isPremiumUser;
                                const lockedByProvince =
                                    quiz.lockReason === 'province' ||
                                    provinceAccessLocked;

                                return (
                                    <a
                                        key={quiz.id}
                                        href={
                                            lockedByProvince &&
                                            assignedProvinceHref
                                                ? `${assignedProvinceHref}#rules-quizzes`
                                                : locked
                                                  ? '#choose-plan'
                                                  : `/quiz/${quiz.id}`
                                        }
                                        className={`group rounded-2xl border bg-white p-6 shadow-[0_24px_70px_-44px_rgba(15,23,42,0.45)] transition hover:-translate-y-1 ${
                                            locked
                                                ? 'border-amber-200 hover:border-amber-300'
                                                : 'border-purple-100 hover:border-purple-300'
                                        }`}
                                    >
                                        <div className="mb-5 flex items-center justify-between gap-3">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold tracking-[0.16em] uppercase ${
                                                    locked
                                                        ? 'bg-amber-50 text-amber-700'
                                                        : 'bg-purple-50 text-purple-700'
                                                }`}
                                            >
                                                {locked ? (
                                                    <Lock className="h-3.5 w-3.5" />
                                                ) : (
                                                    <Crown className="h-3.5 w-3.5" />
                                                )}
                                                {lockedByProvince
                                                    ? 'Province locked'
                                                    : locked
                                                      ? 'Locked'
                                                      : 'Premium Rules'}
                                            </span>
                                            {locked ? (
                                                <Lock className="h-5 w-5 text-amber-500" />
                                            ) : (
                                                <ArrowRight className="h-5 w-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-purple-600" />
                                            )}
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-950">
                                            {quiz.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-slate-600">
                                            {quiz.description}
                                        </p>
                                        <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                                            <div className="rounded-xl bg-slate-50 px-3 py-2">
                                                <div className="font-bold text-slate-950">
                                                    {quiz.questionTarget}
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    Questions
                                                </div>
                                            </div>
                                            <div className="rounded-xl bg-slate-50 px-3 py-2">
                                                <div className="font-bold text-slate-950">
                                                    {quiz.durationMinutes} min
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    Timer
                                                </div>
                                            </div>
                                        </div>
                                        <div
                                            className={`mt-5 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
                                                locked
                                                    ? 'bg-slate-950 text-white group-hover:bg-blue-700'
                                                    : 'bg-purple-600 text-white group-hover:bg-purple-700'
                                            }`}
                                        >
                                            {locked && (
                                                <Lock className="h-4 w-4" />
                                            )}
                                            {lockedByProvince
                                                ? 'Open assigned province'
                                                : locked
                                                  ? 'Unlock premium'
                                                  : 'Start quiz'}
                                        </div>
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            <section className="bg-slate-50 py-12 text-slate-900">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
                        {stats.map((stat, index) => (
                            <div
                                key={index}
                                className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm"
                            >
                                <div className="text-3xl font-bold text-slate-900">
                                    {stat.value}
                                </div>
                                <div className="mt-2 text-sm text-slate-600">
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {examGuide && (
                <section className="bg-[linear-gradient(180deg,#f8fbff_0%,#edf5ff_100%)] py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                            <div className="rounded-[2rem] border border-blue-100 bg-white p-8 shadow-[0_20px_60px_-34px_rgba(15,23,42,0.35)] md:p-10">
                                <div className="mb-4 inline-flex rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold tracking-[0.26em] text-blue-700 uppercase">
                                    Province Test Guide
                                </div>
                                <h2 className="text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
                                    {examGuide.heading}
                                </h2>

                                <div className="mt-6 space-y-5 text-base leading-8 text-slate-600 md:text-lg">
                                    {examGuide.intro.map((paragraph) => (
                                        <p key={paragraph}>{paragraph}</p>
                                    ))}
                                </div>

                                {examGuide.bullets && (
                                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                        {examGuide.bullets.map((bullet) => (
                                            <div
                                                key={bullet}
                                                className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-medium text-slate-700"
                                            >
                                                {bullet}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <p className="mt-6 text-base leading-8 text-slate-700 md:text-lg">
                                    {examGuide.closing}
                                </p>
                            </div>

                            <div className="rounded-[2rem] bg-slate-950 p-8 text-white shadow-[0_24px_80px_-40px_rgba(15,23,42,0.9)] md:p-10">
                                <div className="mb-4 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold tracking-[0.26em] text-blue-100 uppercase">
                                    Quick Facts
                                </div>
                                <h3 className="text-2xl font-bold md:text-3xl">
                                    Key details for {province.name} learners
                                </h3>
                                <p className="mt-4 text-base leading-8 text-slate-300">
                                    Review the most important test-format
                                    details before you start drilling questions
                                    so your practice matches the real exam as
                                    closely as possible.
                                </p>

                                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                                    {examGuide.highlights.map((item) => (
                                        <div
                                            key={item}
                                            className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm leading-7 font-medium text-slate-100"
                                        >
                                            {item}
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-8 rounded-2xl bg-blue-500/15 px-5 py-4 text-sm leading-7 font-medium text-blue-100">
                                    Practice the format you will actually face,
                                    build confidence early, and move into your
                                    next licence stage with fewer surprises.
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {dlImageSrc && (
                <section className="border-b border-gray-200 bg-white py-16">
                    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                        <div className="mb-8 text-center">
                            <h2 className="mb-3 text-3xl font-bold text-gray-900 md:text-4xl">
                                Your {province.name} driver&apos;s licence
                            </h2>
                            <p className="mx-auto max-w-2xl text-lg text-gray-600">
                                Recognize the layout and fields on a real{' '}
                                {province.name} licence card. Images are
                                specimens for training — not real credentials.
                            </p>
                        </div>
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50 shadow-lg">
                            <img
                                src={dlImageSrc}
                                alt={`Sample ${province.name} driver’s licence (specimen)`}
                                className="mx-auto h-auto w-full max-w-4xl object-contain"
                                loading="lazy"
                            />
                        </div>
                    </div>
                </section>
            )}

            <section className="bg-gray-50 py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">
                            Everything You Need for {province.name} Driving Test
                            Success
                        </h2>
                        <p className="mx-auto max-w-2xl text-xl text-gray-600">
                            Our comprehensive platform provides all the tools
                            and resources you need
                        </p>
                    </div>
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="rounded-xl bg-white p-6 text-center shadow-lg"
                            >
                                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                                    <feature.icon className="h-8 w-8 text-blue-600" />
                                </div>
                                <h3 className="mb-2 text-xl font-semibold text-gray-900">
                                    {feature.title}
                                </h3>
                                <p className="text-gray-600">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-white py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">
                            Your Path to Success
                        </h2>
                        <p className="mx-auto max-w-2xl text-xl text-gray-600">
                            Follow our proven 4-step process to pass your{' '}
                            {province.name} driving test
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
                        {[
                            {
                                step: 1,
                                title: 'Assessment',
                                description:
                                    'Take our initial assessment to identify your knowledge gaps',
                            },
                            {
                                step: 2,
                                title: 'Study',
                                description:
                                    'Follow your personalized study plan with province-specific materials',
                            },
                            {
                                step: 3,
                                title: 'Practice',
                                description:
                                    'Complete practice tests and virtual road simulations',
                            },
                            {
                                step: 4,
                                title: 'Test Ready',
                                description:
                                    'Feel confident and prepared for your actual driving test',
                            },
                        ].map((item) => (
                            <div key={item.step} className="text-center">
                                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
                                    {item.step}
                                </div>
                                <h3 className="mb-2 text-xl font-semibold text-gray-900">
                                    {item.title}
                                </h3>
                                <p className="text-gray-600">
                                    {item.description}
                                </p>
                                {item.step < 4 && (
                                    <div className="absolute top-6 left-full hidden w-full md:block">
                                        <ArrowRight className="mx-auto h-6 w-6 text-blue-300" />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section id="choose-plan" className="scroll-mt-24 bg-gray-50 py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">
                            Choose your {province.name} plan
                        </h2>
                        <p className="mx-auto max-w-2xl text-xl text-gray-600">
                            Select the perfect plan for your {province.name}{' '}
                            driving test preparation
                        </p>
                    </div>
                    <PricingPage province={province.name} plans={plans} />
                </div>
            </section>
        </LandingLayout>
    );
};

export default ProvinceLanding;
