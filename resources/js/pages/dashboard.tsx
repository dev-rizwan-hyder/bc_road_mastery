import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    BookOpenCheck,
    CheckCircle2,
    Crown,
    Download,
    FileText,
    Gauge,
} from 'lucide-react';
import { dashboard } from '@/routes';

type Student = {
    name: string;
    email: string;
    role: string;
};

type Stats = {
    total_attempts: number;
    passed_count: number;
    average_score: number;
    best_score: number;
    free_quizzes_remaining: number;
    is_premium: boolean;
};

type Subscription = {
    plan_name: string;
    days_remaining: number;
    expires_at: string | null;
} | null;

type RecentAttempt = {
    id: number;
    quiz_title: string;
    province: string | null;
    score: number;
    passed: boolean;
    completed_at: string | null;
    quiz_download_url: string | null;
    result_sheet_url: string | null;
};

type Province = {
    name: string;
    slug: string;
    code: string;
};

export default function Dashboard({
    student,
    stats,
    subscription,
    recentAttempts,
    provinces,
}: {
    student: Student;
    stats: Stats;
    subscription: Subscription;
    recentAttempts: RecentAttempt[];
    provinces: Province[];
}) {
    const freeRemaining =
        stats.free_quizzes_remaining === -1
            ? 'Unlimited'
            : stats.free_quizzes_remaining;

    return (
        <>
            <Head title="Student Dashboard" />
            <div className="space-y-8 p-6">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                        <p className="text-sm font-medium text-blue-700">
                            Student Dashboard
                        </p>
                        <h1 className="mt-1 text-3xl font-bold text-gray-950">
                            Welcome back, {student.name}
                        </h1>
                        <p className="mt-2 max-w-2xl text-gray-600">
                            Track your quiz progress, continue practice, and
                            manage premium access from one place.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Link
                            href="/courses"
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
                        >
                            <BookOpenCheck className="h-4 w-4" />
                            Explore Courses
                        </Link>
                        {!stats.is_premium && (
                            <Link
                                href="/subscribe"
                                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                <Crown className="h-4 w-4" />
                                Upgrade
                            </Link>
                        )}
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        icon={Gauge}
                        label="Average score"
                        value={`${stats.average_score}%`}
                    />
                    <StatCard
                        icon={Award}
                        label="Best score"
                        value={`${stats.best_score}%`}
                    />
                    <StatCard
                        icon={CheckCircle2}
                        label="Passed quizzes"
                        value={`${stats.passed_count}/${stats.total_attempts}`}
                    />
                    <StatCard
                        icon={BookOpenCheck}
                        label="Free quizzes"
                        value={String(freeRemaining)}
                    />
                </div>

                <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-950">
                                    Recent quiz attempts
                                </h2>
                                <p className="mt-1 text-sm text-gray-600">
                                    Your latest practice results are shown here.
                                </p>
                            </div>
                            <Link
                                href="/courses"
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
                            >
                                Courses
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        <div className="mt-6 overflow-hidden rounded-lg border border-gray-200">
                            {recentAttempts.length > 0 ? (
                                <div className="divide-y divide-gray-200">
                                    {recentAttempts.map((attempt) => (
                                        <div
                                            key={attempt.id}
                                            className="grid gap-3 p-4 md:grid-cols-[1fr_auto] md:items-center"
                                        >
                                            <div>
                                                <div className="font-medium text-gray-950">
                                                    {attempt.quiz_title}
                                                </div>
                                                <div className="mt-1 text-sm text-gray-500">
                                                    {attempt.province ??
                                                        'Practice'}{' '}
                                                    {attempt.completed_at
                                                        ? `- ${new Date(attempt.completed_at).toLocaleDateString()}`
                                                        : ''}
                                                </div>
                                            </div>
                                            <div className="flex flex-col gap-2 md:items-end">
                                                <div className="flex items-center gap-3">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                            attempt.passed
                                                                ? 'bg-green-100 text-green-700'
                                                                : 'bg-red-100 text-red-700'
                                                        }`}
                                                    >
                                                        {attempt.passed
                                                            ? 'Passed'
                                                            : 'Practice again'}
                                                    </span>
                                                    <span className="text-lg font-bold text-gray-950">
                                                        {attempt.score}%
                                                    </span>
                                                </div>
                                                {(attempt.quiz_download_url ||
                                                    attempt.result_sheet_url) && (
                                                    <div className="flex flex-wrap gap-2 md:justify-end">
                                                        {attempt.quiz_download_url && (
                                                            <a
                                                                href={
                                                                    attempt.quiz_download_url
                                                                }
                                                                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                                                            >
                                                                <Download className="h-3.5 w-3.5" />
                                                                Quiz PDF
                                                            </a>
                                                        )}
                                                        {attempt.result_sheet_url && (
                                                            <a
                                                                href={
                                                                    attempt.result_sheet_url
                                                                }
                                                                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                                            >
                                                                <FileText className="h-3.5 w-3.5" />
                                                                Result sheet
                                                            </a>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 text-center">
                                    <BookOpenCheck className="mx-auto h-10 w-10 text-blue-600" />
                                    <h3 className="mt-3 font-semibold text-gray-950">
                                        No quiz attempts yet
                                    </h3>
                                    <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
                                        Start with a province practice quiz and
                                        your results will appear here.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>

                    <aside className="space-y-6">
                        <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-semibold text-gray-950">
                                Access status
                            </h2>
                            <div className="mt-4 rounded-lg bg-gray-50 p-4">
                                <div className="text-sm font-medium text-gray-500">
                                    Current plan
                                </div>
                                <div className="mt-1 text-xl font-bold text-gray-950">
                                    {subscription?.plan_name ?? 'Free'}
                                </div>
                                <p className="mt-2 text-sm text-gray-600">
                                    {subscription
                                        ? subscription.days_remaining === -1
                                            ? 'Lifetime premium access is active.'
                                            : `Premium access ${subscription.expires_at ? `ends on ${subscription.expires_at}` : 'is active'}.`
                                        : 'Free quizzes are open across all provinces. Premium unlocks the selected province.'}
                                </p>
                            </div>
                        </section>

                        <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-semibold text-gray-950">
                                Practice by province
                            </h2>
                            <div className="mt-4 grid gap-2">
                                {provinces.slice(0, 6).map((province) => (
                                    <Link
                                        key={province.slug}
                                        href={`/province/${province.slug}`}
                                        className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-800 hover:border-blue-200 hover:bg-blue-50"
                                    >
                                        <span>{province.name}</span>
                                        <span className="text-xs text-gray-500">
                                            {province.code}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    </aside>
                </div>
            </div>
        </>
    );
}

function StatCard({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof Gauge;
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <div className="text-sm font-medium text-gray-500">
                        {label}
                    </div>
                    <div className="mt-2 text-2xl font-bold text-gray-950">
                        {value}
                    </div>
                </div>
                <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
                    <Icon className="h-5 w-5" />
                </div>
            </div>
        </div>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Student Dashboard',
            href: dashboard(),
        },
    ],
};
