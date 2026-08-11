import { Head, Link } from '@inertiajs/react';

function answerId(entryKey, entryValue) {
    if (entryValue && typeof entryValue === 'object' && 'id' in entryValue) {
        return String(entryValue.id);
    }

    return String(entryKey);
}

function answerText(entryValue) {
    if (entryValue === null || entryValue === undefined) {
        return '';
    }

    if (typeof entryValue === 'string' || typeof entryValue === 'number') {
        return String(entryValue);
    }

    if (typeof entryValue === 'object' && 'answer' in entryValue) {
        return String(entryValue.answer ?? '');
    }

    return JSON.stringify(entryValue);
}

function safeDisplay(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string' || typeof value === 'number') return String(value);
    if (typeof value === 'object') {
        if ('answer' in value) return String(value.answer ?? '');
        if ('id' in value && 'answer' in value) return String(value.answer ?? '');
        try {
            return JSON.stringify(value);
        } catch (e) {
            return String(value);
        }
    }
    return String(value);
}

export default function QuizResults({ attempt }) {
    if (!attempt) {
        return (
            <>
                <Head title="Quiz Results" />
                <div className="min-h-screen bg-slate-50 px-4 py-10">
                    <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                        <h1 className="text-2xl font-bold text-slate-950">
                            Quiz results unavailable
                        </h1>
                        <p className="mt-3 text-slate-600">
                            We could not load this quiz attempt. Please return
                            to your dashboard and try again.
                        </p>
                        <Link
                            href="/dashboard"
                            className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
                        >
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            </>
        );
    }

    const details = Array.isArray(attempt.details)
        ? attempt.details.filter(
              (detail) => detail && typeof detail === 'object',
          )
        : [];
    const score = Number(attempt.score ?? 0);
    const correctCount = Number(attempt.correct_count ?? 0);
    const totalQuestions = Number(attempt.total_questions ?? details.length);
    const passingScore = Number(attempt.passing_score ?? 80);

    const formatTime = (seconds) => {
        if (!seconds) return 'N/A';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    const formatCompletedAt = (value) => {
        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return value;
        }

        return new Intl.DateTimeFormat('en-CA', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(date);
    };

    const stats =
        details.length === 0
            ? {
                  correct: correctCount,
                  incorrect: Math.max(0, totalQuestions - correctCount),
                  percentage: score,
              }
            : {
                  correct: correctCount,
                  incorrect: details.filter((d) => !d?.correct).length,
                  percentage: score,
              };

    const isPassing = stats.percentage >= passingScore;

    return (
        <>
            <Head title="Quiz Results" />
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-8">
                <div className="mx-auto max-w-4xl">
                    {/* Header */}
                    <div className="mb-6">
                        <Link
                            href="/dashboard"
                            className="flex items-center gap-2 font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>

                    {/* Results Card */}
                    <div className="overflow-hidden rounded-lg bg-white shadow-lg">
                        {/* Score Header */}
                        <div
                            className={`p-8 ${
                                isPassing
                                    ? 'bg-gradient-to-r from-green-500 to-green-600'
                                    : 'bg-gradient-to-r from-red-500 to-red-600'
                            } text-white`}
                        >
                                <h1 className="mb-2 text-3xl font-bold">
                                {safeDisplay(attempt.quiz_title) || 'Quiz Results'}
                            </h1>
                            <div className="mb-4 text-center">
                                <div className="mb-2 text-6xl font-bold">
                                    {Math.round(stats.percentage)}%
                                </div>
                                <div className="text-lg">
                                    {isPassing ? '✓ PASSED' : '✗ FAILED'} •
                                    Passing Score: {passingScore}%
                                </div>
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-4 border-b bg-gray-50 p-8 md:grid-cols-4">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">
                                    {stats.correct}
                                </div>
                                <div className="text-sm text-gray-600">
                                    Correct
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-red-600">
                                    {stats.incorrect}
                                </div>
                                <div className="text-sm text-gray-600">
                                    Incorrect
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">
                                    {totalQuestions}
                                </div>
                                <div className="text-sm text-gray-600">
                                    Total Questions
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-purple-600">
                                    {formatTime(attempt.time_spent_seconds)}
                                </div>
                                <div className="text-sm text-gray-600">
                                    Time Spent
                                </div>
                            </div>
                        </div>

                        {/* Questions Review (Premium Users) */}
                        {details.length > 0 && (
                            <div className="p-8">
                                <h2 className="mb-6 text-2xl font-bold text-gray-800">
                                    Questions Review
                                </h2>

                                <div className="space-y-6">
                                    {details.map((detail, index) => (
                                        <div
                                            key={detail.id || index}
                                            className={`rounded border-l-4 p-6 ${
                                                detail.correct
                                                    ? 'border-green-500 bg-green-50'
                                                    : 'border-red-500 bg-red-50'
                                            }`}
                                        >
                                            <div className="mb-3 flex items-start justify-between">
                                                <h3 className="flex-1 text-lg font-semibold text-gray-800">
                                                    Q{index + 1}.{' '}
                                                    {safeDisplay(detail.question) ||
                                                        'Question unavailable'}
                                                </h3>
                                                <span
                                                    className={`ml-4 rounded-full px-3 py-1 text-sm font-semibold ${
                                                        detail.correct
                                                            ? 'bg-green-500 text-white'
                                                            : 'bg-red-500 text-white'
                                                    }`}
                                                >
                                                    {detail.correct
                                                        ? '✓ Correct'
                                                        : '✗ Incorrect'}
                                                </span>
                                            </div>

                                            {/* Answer Details */}
                                            <div className="space-y-2 text-sm">
                                                {detail.answers &&
                                                    typeof detail.answers ===
                                                        'object' &&
                                                    Object.entries(
                                                        detail.answers,
                                                    ).map(([key, value]) => {
                                                        const optionId =
                                                            answerId(
                                                                key,
                                                                value,
                                                            );
                                                        const isCorrectOption =
                                                            optionId ===
                                                            detail.correct_option;
                                                        const isChosenOption =
                                                            optionId ===
                                                            detail.chosen;
                                                        const isWrongChoice =
                                                            isChosenOption &&
                                                            !isCorrectOption &&
                                                            !detail.correct;

                                                        return (
                                                            <div
                                                                key={key}
                                                                className={`rounded border-l-2 p-3 ${
                                                                    isCorrectOption
                                                                        ? 'border-green-500 bg-white text-gray-700'
                                                                        : isWrongChoice
                                                                          ? 'border-red-500 bg-white text-gray-700'
                                                                          : 'border-gray-300 bg-gray-100 text-gray-600'
                                                                }`}
                                                            >
                                                                <div className="flex items-start gap-2">
                                                                    <span className="font-semibold text-gray-700">
                                                                        {
                                                                            optionId
                                                                        }
                                                                        .
                                                                    </span>
                                                                    <div className="flex-1">
                                                                        <div>
                                                                            {safeDisplay(
                                                                                value,
                                                                            )}
                                                                        </div>
                                                                        <div className="mt-1 text-xs text-gray-500">
                                                                            {isCorrectOption && (
                                                                                <span className="font-semibold text-green-600">
                                                                                    ✓
                                                                                    Correct
                                                                                    Answer
                                                                                </span>
                                                                            )}
                                                                            {isWrongChoice && (
                                                                                <span className="font-semibold text-red-600">
                                                                                    ✗
                                                                                    Your
                                                                                    Answer
                                                                                </span>
                                                                            )}
                                                                            {isChosenOption &&
                                                                                isCorrectOption && (
                                                                                    <span className="font-semibold text-green-600">
                                                                                        ✓
                                                                                        Your
                                                                                        Answer
                                                                                    </span>
                                                                                )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                            </div>

                                            {detail.explanation && (
                                                <div className="mt-4 rounded border-l-2 border-blue-500 bg-blue-50 p-3">
                                                    <p className="text-sm text-blue-800">
                                                        <span className="font-semibold">
                                                            Explanation:
                                                        </span>{' '}
                                                        {safeDisplay(detail.explanation)}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex justify-center gap-4 border-t bg-gray-50 p-8">
                            <Link
                                href={`/quiz/${attempt.quiz_id}`}
                                className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
                            >
                                Retake Quiz
                            </Link>
                            <Link
                                href="/dashboard"
                                className="rounded-lg bg-gray-300 px-6 py-3 font-semibold text-gray-800 transition hover:bg-gray-400"
                            >
                                Back to Dashboard
                            </Link>
                        </div>
                    </div>

                    {/* Meta Information */}
                    <div className="mt-6 rounded-lg bg-white p-4 text-center text-sm text-gray-600 shadow">
                        <p>
                            Completed on{' '}
                            {formatCompletedAt(attempt.completed_at)} • Attempt
                            #{attempt.id}
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
