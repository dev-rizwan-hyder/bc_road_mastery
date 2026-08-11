import { Head, Link, usePage } from '@inertiajs/react';
import { Crown, Lock } from 'lucide-react';

type Quiz = {
    id: number;
    title: string;
    access_level: string;
    template_key: string | null;
};

type Province = {
    id: number;
    name: string;
    slug: string;
    code?: string;
};

type Course = {
    id: number;
    title: string;
    description?: string;
    is_free?: boolean;
    province?: { name: string; slug: string };
    quizzes?: Quiz[];
};

type QuizCard = Quiz & { courseTitle: string };

export default function Courses({
    courses,
    isPremiumUser,
    province,
}: {
    courses: Course[];
    isPremiumUser: boolean;
    province: Province;
}) {
    const page = usePage();
    const user = page.props.auth?.user ?? null;

    const freeQuizzes = (courses || []).flatMap((course) =>
        (course.quizzes || [])
            .filter((quiz) => quiz.access_level === 'free')
            .map((quiz) => ({ ...quiz, courseTitle: course.title })),
    ) as QuizCard[];

    const premiumQuizzes = (courses || []).flatMap((course) =>
        (course.quizzes || [])
            .filter((quiz) => quiz.access_level === 'premium')
            .map((quiz) => ({ ...quiz, courseTitle: course.title })),
    ) as QuizCard[];

    return (
        <>
            <Head title="Practice quizzes" />
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="rounded-[2rem] border border-slate-200 bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.12),_transparent_32%),linear-gradient(180deg,#ffffff_0%,#f8fbff_100%)] p-8 shadow-sm sm:p-10">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <p className="text-sm font-semibold tracking-[0.24em] text-sky-700 uppercase">
                                {province.name} - Practice tests
                            </p>
                            <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                                Start your next quiz
                            </h1>
                            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
                                Pick any free quiz to start practicing. Premium
                                quizzes unlock with a subscription.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-sm font-semibold tracking-[0.24em] text-slate-500 uppercase">
                                Province
                            </p>
                            <h2 className="mt-2 text-2xl font-bold text-slate-950">
                                {province.name}
                            </h2>
                            <p className="mt-2 text-sm leading-7 text-slate-600">
                                Free quizzes are available immediately. Premium
                                quizzes unlock with an active subscription.
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 grid gap-6 xl:grid-cols-2">
                        <section className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold tracking-[0.24em] text-emerald-700 uppercase">
                                        Free practice
                                    </p>
                                    <h3 className="mt-2 text-xl font-semibold text-slate-950">
                                        Start with the essentials
                                    </h3>
                                </div>
                                <div className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-emerald-700">
                                    {freeQuizzes.length} available
                                </div>
                            </div>
                            <div className="mt-5 space-y-3">
                                {freeQuizzes.length ? (
                                    freeQuizzes.map((quiz) => (
                                        <div
                                            key={quiz.id}
                                            className="rounded-2xl border border-emerald-100 bg-white p-4"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <div className="font-semibold text-slate-900">
                                                        {quiz.title}
                                                    </div>
                                                    <div className="mt-1 text-sm text-slate-600">
                                                        {quiz.courseTitle}
                                                    </div>
                                                </div>
                                                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                                    Free
                                                </span>
                                            </div>
                                            <Link
                                                href={`/quiz/${quiz.id}`}
                                                className="mt-4 inline-flex items-center rounded-full bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                                            >
                                                Start quiz
                                            </Link>
                                        </div>
                                    ))
                                ) : (
                                    <p className="rounded-2xl border border-dashed border-emerald-200 bg-white/70 p-4 text-sm text-slate-600">
                                        No free quizzes are available yet.
                                    </p>
                                )}
                            </div>
                        </section>

                        <section className="rounded-3xl border border-amber-200 bg-amber-50/70 p-5">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold tracking-[0.24em] text-amber-700 uppercase">
                                        Premium practice
                                    </p>
                                    <h3 className="mt-2 text-xl font-semibold text-slate-950">
                                        Unlock deeper prep
                                    </h3>
                                </div>
                                <div className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-amber-700">
                                    {premiumQuizzes.length} available
                                </div>
                            </div>
                            <div className="mt-5 space-y-3">
                                {premiumQuizzes.length ? (
                                    premiumQuizzes.map((quiz) => {
                                        const locked = !isPremiumUser;

                                        return (
                                            <div
                                                key={quiz.id}
                                                className={`rounded-2xl border p-4 ${
                                                    locked
                                                        ? 'border-amber-200 bg-white'
                                                        : 'border-sky-200 bg-white'
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <div className="font-semibold text-slate-900">
                                                            {quiz.title}
                                                        </div>
                                                        <div className="mt-1 text-sm text-slate-600">
                                                            {quiz.courseTitle}
                                                        </div>
                                                    </div>
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                            locked
                                                                ? 'bg-amber-100 text-amber-700'
                                                                : 'bg-sky-100 text-sky-700'
                                                        }`}
                                                    >
                                                        {locked ? (
                                                            <Lock className="h-3.5 w-3.5" />
                                                        ) : (
                                                            <Crown className="h-3.5 w-3.5" />
                                                        )}
                                                        {locked
                                                            ? 'Locked'
                                                            : 'Premium'}
                                                    </span>
                                                </div>
                                                <div className="mt-4">
                                                    {locked ? (
                                                        <Link
                                                            href="/subscribe"
                                                            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
                                                        >
                                                            <Lock className="h-4 w-4" />
                                                            Unlock premium
                                                        </Link>
                                                    ) : (
                                                        <Link
                                                            href={`/quiz/${quiz.id}`}
                                                            className="inline-flex items-center rounded-full bg-sky-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
                                                        >
                                                            Start quiz
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p className="rounded-2xl border border-dashed border-amber-200 bg-white/70 p-4 text-sm text-slate-600">
                                        No premium quizzes are available yet.
                                    </p>
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </>
    );
}
