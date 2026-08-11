import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Edit2, Trash2, RefreshCw } from 'lucide-react';

type Province = {
    id: number;
    name: string;
    slug: string;
};

type Quiz = {
    id: number;
    title: string;
    template_key: string | null;
    access_level: string;
    questions_count: number;
    category?: string;
    province_id?: number;
};

type Question = {
    id: number;
    quiz_id: number;
    question: string;
    category: string;
    option_a: string;
    option_b: string;
    option_c: string;
    option_d: string;
    correct_option: string;
    image_url: string | null;
    time_seconds: number;
};

export default function ProvinceQuizQuestionsAdmin({
    province,
    quizzes: initialQuizzes,
    questions: initialQuestions,
}: {
    province: Province;
    quizzes: Quiz[];
    questions: Question[];
}) {
    const [selectedQuizId, setSelectedQuizId] = useState<number | ''>('');
    const [search, setSearch] = useState('');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);

    const quizzes = initialQuizzes;
    const questions = initialQuestions;

    // All quizzes are already filtered for BC
    const filteredQuizzes = quizzes;

    const filteredQuestions = selectedQuizId
        ? questions.filter(q => q.quiz_id === selectedQuizId && q.question.toLowerCase().includes(search.toLowerCase()))
        : [];

    const selectedQuiz = quizzes.find(q => q.id === selectedQuizId);
    const selectedProvince = province;

    const handleEdit = (question: Question) => {
        router.get(`/admin/questions?quiz_id=${selectedQuizId}`);
    };

    const handleDelete = (id: number) => {
        if (confirm('Delete this question?')) {
            router.delete(`/admin/questions/${id}`);
        }
    };

    const handleAddQuestion = () => {
        if (selectedQuizId) {
            router.get(`/admin/questions?quiz_id=${selectedQuizId}`);
        }
    };

    const handleSelectRow = (id: number) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    const isAllSelected = filteredQuestions.length > 0 && filteredQuestions.every(q => selectedIds.includes(q.id));

    const handleSelectAll = () => {
        if (isAllSelected) {
            const filteredQuestionIds = filteredQuestions.map(q => q.id);
            setSelectedIds(prev => prev.filter(id => !filteredQuestionIds.includes(id)));
        } else {
            const filteredQuestionIds = filteredQuestions.map(q => q.id);
            setSelectedIds(prev => Array.from(new Set([...prev, ...filteredQuestionIds])));
        }
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        if (confirm(`Are you sure you want to delete the ${selectedIds.length} selected question(s)?`)) {
            router.post('/admin/questions/bulk-destroy', {
                ids: selectedIds
            }, {
                onSuccess: () => {
                    setSelectedIds([]);
                }
            });
        }
    };

    const handleSyncOntarioSigns = (sourceTemplateKey: string, sourceLabel: string) => {
        if (!selectedQuizId) return;
        if (confirm(`Are you sure you want to replace all questions in this quiz with questions from Ontario Signs Practice - ${sourceLabel}? This will delete all current questions in this quiz.`)) {
            router.post('/admin/quiz-program/questions/sync-ontario-signs', {
                quiz_id: selectedQuizId,
                source_template_key: sourceTemplateKey
            });
        }
    };

    return (
        <div className="space-y-6 p-6">
            <Head title="Province Quiz Questions" />

            <div>
                <h1 className="text-3xl font-bold">Manage Quiz Questions</h1>
                <p className="mt-2 text-gray-600">
                    {province.name} - Select a quiz to view and manage its questions.
                </p>
            </div>

            {/* Quiz Selection */}
            <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Quiz</label>
                <div className="max-w-md">
                    <select
                        value={selectedQuizId}
                        onChange={(e) => {
                            setSelectedQuizId(e.target.value ? Number(e.target.value) : '');
                            setSelectedIds([]);
                        }}
                        className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 shadow-sm"
                    >
                        <option value="">Select a quiz...</option>
                        {filteredQuizzes.map((q) => (
                            <option key={q.id} value={q.id}>
                                {q.title} ({q.questions_count} questions)
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Questions Section */}
            {selectedQuizId && (
                <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">
                                Questions in "{selectedQuiz?.title}"
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                                {selectedProvince?.name} - {filteredQuestions.length} question
                                {filteredQuestions.length !== 1 ? 's' : ''}
                                {selectedIds.length > 0 && (
                                    <span className="ml-2 font-semibold text-red-600">
                                        ({selectedIds.length} selected)
                                    </span>
                                )}
                            </p>
                        </div>
                        <div className="flex gap-2">
                            {selectedQuiz?.category === 'signs' && (
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => handleSyncOntarioSigns('free_3', 'Free 1')}
                                        className="flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition duration-150 ease-in-out shadow-sm"
                                    >
                                        <RefreshCw className="h-3.5 w-3.5" />
                                        Sync ON Signs Free 1
                                    </button>
                                    <button
                                        onClick={() => handleSyncOntarioSigns('premium_9', 'Premium 1')}
                                        className="flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 transition duration-150 ease-in-out shadow-sm"
                                    >
                                        <RefreshCw className="h-3.5 w-3.5" />
                                        Sync ON Signs Premium 1
                                    </button>
                                    <button
                                        onClick={() => handleSyncOntarioSigns('premium_10', 'Premium 2')}
                                        className="flex items-center gap-1.5 rounded-md border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700 hover:bg-violet-100 transition duration-150 ease-in-out shadow-sm"
                                    >
                                        <RefreshCw className="h-3.5 w-3.5" />
                                        Sync ON Signs Premium 2
                                    </button>
                                    <button
                                        onClick={() => handleSyncOntarioSigns('premium_11', 'Premium 3')}
                                        className="flex items-center gap-1.5 rounded-md border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-700 hover:bg-purple-100 transition duration-150 ease-in-out shadow-sm"
                                    >
                                        <RefreshCw className="h-3.5 w-3.5" />
                                        Sync ON Signs Premium 3
                                    </button>
                                </div>
                            )}
                            {selectedIds.length > 0 && (
                                <button
                                    onClick={handleBulkDelete}
                                    className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition duration-150 ease-in-out shadow-sm"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Delete Selected ({selectedIds.length})
                                </button>
                            )}
                            <button
                                onClick={handleAddQuestion}
                                className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                            >
                                <Plus className="h-4 w-4" />
                                Add Question
                            </button>
                        </div>
                    </div>

                    {/* Search */}
                    <input
                        placeholder="Search questions..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setSelectedIds([]);
                        }}
                        className="mb-4 max-w-md rounded-md border border-slate-200 px-3 py-2 w-full"
                    />

                    {/* Questions Table */}
                    {filteredQuestions.length === 0 ? (
                        <div className="py-8 text-center text-gray-500">
                            No questions found.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="border-b bg-slate-50">
                                    <tr>
                                        <th className="w-12 px-4 py-3 text-left">
                                            <input
                                                type="checkbox"
                                                checked={isAllSelected}
                                                onChange={handleSelectAll}
                                                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                            />
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-slate-900">Question</th>
                                        <th className="px-4 py-3 text-left font-medium text-slate-900">Category</th>
                                        <th className="px-4 py-3 text-center font-medium text-slate-900">Image</th>
                                        <th className="px-4 py-3 text-right font-medium text-slate-900">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredQuestions.map((q) => (
                                        <tr key={q.id} className="border-b hover:bg-slate-50">
                                            <td className="px-4 py-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.includes(q.id)}
                                                    onChange={() => handleSelectRow(q.id)}
                                                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="max-w-xs truncate text-slate-900">
                                                    {q.question}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${
                                                        q.category === 'signs'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : 'bg-violet-100 text-violet-700'
                                                    }`}
                                                >
                                                    {q.category === 'signs' ? 'Traffic Signs' : 'Rules'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {q.image_url ? (
                                                    <span className="text-green-600 font-semibold">✓</span>
                                                ) : (
                                                    <span className="text-gray-400">—</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => handleEdit(q)}
                                                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                                    >
                                                        <Edit2 className="h-3 w-3" />
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(q.id)}
                                                        className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
