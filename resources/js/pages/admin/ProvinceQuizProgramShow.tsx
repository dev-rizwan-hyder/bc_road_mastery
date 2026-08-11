import { Head, Link, router, useForm } from '@inertiajs/react';

type QuizRow = {
    id: number;
    title: string;
    template_key: string | null;
    access_level: string;
    questions_count: number;
};

export default function ProvinceQuizProgramShow({
    province,
    course,
    quizzes,
}: {
    province: { id: number; name: string; slug: string };
    course: { id: number; title: string } | null;
    quizzes: QuizRow[];
}) {
    const resetForm = useForm({ confirm: '' });

    return (
        <div className="p-6">
            <Head title={`${province.name} — quizzes`} />
            <div className="mb-6">
                <Link href="/admin/quiz-program" className="text-sm text-blue-600 hover:underline">
                    ← All provinces
                </Link>
            </div>
            <h1 className="mb-2 text-2xl font-bold">{province.name}</h1>
            <p className="mb-6 text-gray-600">
                Course: {course?.title ?? '—'} · Template: 15 quizzes (Free 1–3, Premium 1–12).
            </p>

            <div className="mb-6 flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={() =>
                        router.post(`/admin/provinces/${province.id}/quiz-program/sync`, {}, { preserveScroll: true })
                    }
                    className="rounded bg-blue-600 px-4 py-2 text-sm text-white"
                >
                    Sync template
                </button>
                <button
                    type="button"
                    onClick={() =>
                        router.post(`/admin/provinces/${province.id}/quiz-program/prune`, {}, { preserveScroll: true })
                    }
                    className="rounded border border-amber-500 px-4 py-2 text-sm text-amber-800"
                >
                    Remove non-template quizzes
                </button>
            </div>

            <div className="mb-10 rounded border border-red-200 bg-red-50 p-4 dark:bg-red-950/30">
                <h2 className="font-semibold text-red-900">Bulk reset (all provinces)</h2>
                <p className="mb-2 text-sm text-red-800">
                    Deletes all attempts, questions, quizzes, and courses — then recreates the 15-slot template for
                    every province. Type RESET to confirm.
                </p>
                <form
                    className="flex flex-wrap items-end gap-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        resetForm.post('/admin/quiz-program/reset-all');
                    }}
                >
                    <input
                        type="text"
                        value={resetForm.data.confirm}
                        onChange={(e) => resetForm.setData('confirm', e.target.value)}
                        placeholder="RESET"
                        className="rounded border px-2 py-1"
                    />
                    <button
                        type="submit"
                        disabled={resetForm.processing || resetForm.data.confirm !== 'RESET'}
                        className="rounded bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-50"
                    >
                        Wipe & reseed templates
                    </button>
                </form>
            </div>

            <div className="overflow-hidden rounded-lg border">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                            <th className="px-4 py-3">Quiz</th>
                            <th className="px-4 py-3">Slot</th>
                            <th className="px-4 py-3">Access</th>
                            <th className="px-4 py-3">Questions</th>
                            <th className="px-4 py-3"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {quizzes.map((q) => (
                            <tr key={q.id} className="border-t">
                                <td className="px-4 py-3 font-medium">{q.title}</td>
                                <td className="px-4 py-3 text-gray-600">{q.template_key ?? '—'}</td>
                                <td className="px-4 py-3 capitalize">{q.access_level}</td>
                                <td className="px-4 py-3">{q.questions_count}</td>
                                <td className="space-x-2 px-4 py-3 text-right">
                                    <Link
                                        href={`/admin/questions?quiz_id=${q.id}`}
                                        className="text-blue-600 hover:underline"
                                    >
                                        Questions
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (
                                                confirm(
                                                    'Delete this quiz and its questions? Re-run “Sync template” to restore the slot.',
                                                )
                                            ) {
                                                router.delete(`/admin/provinces/${province.id}/quiz-program/quizzes/${q.id}`);
                                            }
                                        }}
                                        className="text-red-600 hover:underline"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
