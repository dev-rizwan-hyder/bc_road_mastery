import { Head, router } from '@inertiajs/react';
import { Download, FileText } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

type QuizPayload = {
    id: number;
    title: string;
    access_level: string;
    duration_seconds: number;
    passing_score: number;
    question_target: number;
    download_url: string | null;
    cheat_sheet_url: string | null;
    questions: Array<{
        id: number;
        question: string;
        image_url: string | null;
        answers: Array<{ id: string; answer: string }>;
    }>;
};

export default function QuizPage({
    quiz,
    isPremiumUser,
}: {
    quiz: QuizPayload;
    isPremiumUser: boolean;
}) {
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const answersRef = useRef<Record<number, string>>({});
    const [startedAt] = useState(() => Date.now());
    const [elapsed, setElapsed] = useState(0);
    const [finished, setFinished] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const autoSubmitted = useRef(false);
    const [result, setResult] = useState<{
        score: number;
        passed: boolean;
        correct_count: number;
        total: number;
        time_spent_seconds: number | null;
        detail?: Array<{
            question_id: number;
            correct: boolean;
            chosen: string | null;
            correct_option: string;
        }>;
        quiz_title?: string;
        redirect?: string | null;
    } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const durationMs = (quiz.duration_seconds || 360) * 1000;
    const questionIds = useMemo(
        () => quiz.questions.map((question) => question.id),
        [quiz.questions],
    );
    const answeredCount = useMemo(
        () =>
            questionIds.filter((questionId) => Boolean(answers[questionId]))
                .length,
        [answers, questionIds],
    );

    useEffect(() => {
        if (finished) {
            return;
        }

        const t = window.setInterval(() => {
            setElapsed(Date.now() - startedAt);
        }, 1000);

        return () => window.clearInterval(t);
    }, [startedAt, finished]);

    const timeLeftSec = useMemo(
        () => Math.max(0, Math.floor((durationMs - elapsed) / 1000)),
        [durationMs, elapsed],
    );

    const formatClock = (sec: number) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;

        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    async function submitQuiz() {
        if (finished || submitting || autoSubmitted.current) {
            return;
        }

        setError(null);
        autoSubmitted.current = true;
        setSubmitting(true);
        setFinished(true);
        const timeSpent = Math.round((Date.now() - startedAt) / 1000);

        try {
            const response = await fetch(`/quiz/${quiz.id}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN':
                        (
                            document.querySelector(
                                'meta[name="csrf-token"]',
                            ) as HTMLMetaElement
                        )?.content || '',
                },
                body: JSON.stringify({
                    question_ids: questionIds,
                    answers: answersRef.current,
                    time_spent_seconds: timeSpent,
                }),
            });
            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401 && data.login_url) {
                    router.visit(data.login_url);

                    return;
                }

                if (data.redirect) {
                    router.visit(data.redirect);

                    return;
                }

                setError(data.error || 'An error occurred during submission');
                autoSubmitted.current = false;
                setFinished(false);
            } else {
                // Redirect to results page
                if (data.results_url) {
                    router.visit(data.results_url);
                } else if (data.redirect) {
                    router.visit(data.redirect);
                } else {
                    // Fallback to showing results inline
                    setResult(data);
                }
            }
        } finally {
            setSubmitting(false);
        }
    }

    useEffect(() => {
        if (finished || autoSubmitted.current) {
            return;
        }

        if (elapsed >= durationMs && quiz.questions?.length) {
            void submitQuiz();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps -- timer fires once at limit
    }, [elapsed, durationMs, finished, quiz.questions?.length]);

    if (!quiz.questions?.length) {
        return (
            <div className="p-6">
                <Head title={quiz.title} />
                <p className="text-lg">
                    This quiz has no questions yet. Check back soon.
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <Head title={quiz.title} />
            {/* translation handled by header language selector */}

            {!result && (
                <div className="mx-auto max-w-3xl">
                    <div className="mb-6 flex flex-col justify-between gap-4 border-b border-gray-200 pb-4 md:flex-row md:items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                {quiz.title}
                            </h1>
                            <p className="text-sm text-gray-600">
                                {quiz.question_target} questions · Pass at{' '}
                                {quiz.passing_score}% · Answered {answeredCount}
                                /{questionIds.length}
                            </p>
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            {isPremiumUser && (
                                <div className="flex flex-wrap gap-2">
                                    {quiz.download_url && (
                                        <a
                                            href={quiz.download_url}
                                            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 shadow-sm hover:bg-blue-50"
                                        >
                                            <Download className="h-4 w-4" />
                                            Download quiz
                                        </a>
                                    )}
                                    {quiz.cheat_sheet_url && (
                                        <a
                                            href={quiz.cheat_sheet_url}
                                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                                        >
                                            <FileText className="h-4 w-4" />
                                            Download cheatsheet
                                        </a>
                                    )}
                                </div>
                            )}

                            <div
                                className={`rounded-lg px-4 py-2 text-center font-mono text-xl font-bold ${
                                    timeLeftSec <= 60
                                        ? 'bg-red-100 text-red-800'
                                        : 'bg-blue-100 text-blue-900'
                                }`}
                            >
                                {formatClock(timeLeftSec)}
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-6 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800">
                            <p className="font-semibold">Submission Error</p>
                            <p className="mt-1 text-sm">{error}</p>
                        </div>
                    )}

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            void submitQuiz();
                        }}
                        className="space-y-8"
                    >
                        {quiz.questions.map((q, idx) => (
                            <div
                                key={q.id}
                                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                            >
                                <div className="mb-3 text-sm font-medium text-gray-500">
                                    Question {idx + 1}
                                </div>
                                {q.image_url && (
                                    <div className="mb-4 overflow-hidden rounded-lg border bg-gray-100">
                                        <img
                                            src={q.image_url}
                                            alt={q.question}
                                            className="mx-auto max-h-72 w-full object-contain"
                                        />
                                    </div>
                                )}
                                <div className="mb-4 font-medium text-gray-900">
                                    {q.question}
                                </div>
                                <div className="space-y-2">
                                    {q.answers.map((a) => (
                                        <label
                                            key={a.id}
                                            className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-100 p-3 hover:bg-gray-50"
                                        >
                                            <input
                                                type="radio"
                                                name={`q-${q.id}`}
                                                checked={answers[q.id] === a.id}
                                                onChange={() => {
                                                    const next = {
                                                        ...answersRef.current,
                                                        [q.id]: a.id,
                                                    };
                                                    answersRef.current = next;
                                                    setAnswers(next);
                                                }}
                                            />
                                            <span>
                                                <span className="font-semibold text-blue-600">
                                                    {a.id}.
                                                </span>{' '}
                                                {a.answer}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <div className="sticky bottom-0 flex justify-end gap-3 border-t border-gray-200 bg-gray-50/95 py-4 backdrop-blur">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="rounded-lg bg-green-600 px-8 py-3 font-semibold text-white shadow hover:bg-green-700 disabled:opacity-50"
                            >
                                {submitting ? 'Submitting…' : 'Submit quiz'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {result && (
                <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-8 shadow-lg">
                    <h2 className="mb-2 text-2xl font-bold">Quiz complete</h2>
                    <p className="mb-6 text-gray-600">{quiz.title}</p>

                    <div className="mb-6 grid gap-4 rounded-lg bg-gray-50 p-4 md:grid-cols-3">
                        <div>
                            <div className="text-xs text-gray-500 uppercase">
                                Score
                            </div>
                            <div className="text-2xl font-bold">
                                {result.score}%
                            </div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500 uppercase">
                                Correct
                            </div>
                            <div className="text-2xl font-bold">
                                {result.correct_count}/{result.total}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500 uppercase">
                                Time spent
                            </div>
                            <div className="text-2xl font-bold">
                                {result.time_spent_seconds != null
                                    ? formatClock(result.time_spent_seconds)
                                    : '—'}
                            </div>
                        </div>
                    </div>

                    <p className="mb-6 text-lg">
                        Result:{' '}
                        <strong
                            className={
                                result.passed
                                    ? 'text-green-600'
                                    : 'text-red-600'
                            }
                        >
                            {result.passed ? 'Passed' : 'Not passed'}
                        </strong>{' '}
                        (need {quiz.passing_score}%)
                    </p>

                    {isPremiumUser &&
                        result.detail &&
                        result.detail.length > 0 && (
                            <div className="mt-6 border-t pt-6">
                                <h3 className="mb-3 font-semibold">
                                    Detailed summary
                                </h3>
                                <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
                                    {result.detail.map((row) => (
                                        <li
                                            key={row.question_id}
                                            className={`flex justify-between rounded px-2 py-1 ${
                                                row.correct
                                                    ? 'bg-green-50'
                                                    : 'bg-red-50'
                                            }`}
                                        >
                                            <span>Q #{row.question_id}</span>
                                            <span>
                                                You: {row.chosen ?? '—'} ·
                                                Correct: {row.correct_option}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                    <div className="mt-8 flex gap-3">
                        <a
                            href="/courses"
                            className="rounded-lg border border-gray-300 px-4 py-2"
                        >
                            Back to courses
                        </a>
                        {isPremiumUser && quiz.cheat_sheet_url && (
                            <a
                                href={quiz.cheat_sheet_url}
                                className="rounded-lg border border-blue-200 px-4 py-2 font-semibold text-blue-700"
                            >
                                Download cheatsheet
                            </a>
                        )}
                        {isPremiumUser && (
                            <a
                                href="/dashboard"
                                className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                            >
                                Full result history (dashboard)
                            </a>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
