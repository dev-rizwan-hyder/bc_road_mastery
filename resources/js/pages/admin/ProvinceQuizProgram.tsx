import { Head, Link } from '@inertiajs/react';

type ProvinceRow = {
    id: number;
    name: string;
    slug: string;
    code: string;
    quiz_count: number;
};

export default function ProvinceQuizProgram({ provinces }: { provinces: ProvinceRow[] }) {
    return (
        <div className="p-6">
            <Head title="Quiz program by province" />
            <h1 className="mb-2 text-2xl font-bold">Quiz program</h1>
            <p className="mb-6 text-gray-600">
                Level 1: choose a province. Level 2: manage the 15 template quizzes (3 free + 12 premium) and open
                the question bank for each slot.
            </p>

            <div className="overflow-hidden rounded-lg border">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                            <th className="px-4 py-3">Province</th>
                            <th className="px-4 py-3">Code</th>
                            <th className="px-4 py-3">Quizzes</th>
                            <th className="px-4 py-3"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {provinces.map((p) => (
                            <tr key={p.id} className="border-t">
                                <td className="px-4 py-3 font-medium">{p.name}</td>
                                <td className="px-4 py-3">{p.code}</td>
                                <td className="px-4 py-3">{p.quiz_count}</td>
                                <td className="px-4 py-3 text-right">
                                    <Link
                                        href={`/admin/provinces/${p.id}/quiz-program`}
                                        className="text-blue-600 hover:underline"
                                    >
                                        Manage
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
