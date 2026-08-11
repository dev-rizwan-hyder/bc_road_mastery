import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Filter, Image as ImageIcon, Layers3, Plus, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

type QuizOpt = { id: number; title: string; course?: { title?: string; province?: { name?: string } } };
type QuestionRow = {
    id: number;
    quiz_id: number;
    question: string;
    category: string;
    time_seconds?: number;
    image_url?: string | null;
    quiz?: { title?: string | null } | null;
    course?: { title?: string | null } | null;
    option_a?: string;
    option_b?: string;
    option_c?: string;
    option_d?: string;
    correct_option?: string;
};

export default function Questions({
    questions,
    courses,
    quizzes = [],
    filters,
}: {
    questions: { data: QuestionRow[] };
    courses: any[];
    quizzes?: QuizOpt[];
    filters: any;
}) {
    const [quizId, setQuizId] = useState<number | ''>(filters?.quiz_id ? Number(filters.quiz_id) : '');
    const [search, setSearch] = useState(filters?.search ?? '');
    const [category, setCategory] = useState(filters?.category ?? '');
    const [hasImageOnly, setHasImageOnly] = useState(Boolean(Number(filters?.has_image ?? 0)) || filters?.has_image === true || filters?.has_image === '1');
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<QuestionRow | null>(null);
    const [form, setForm] = useState({
        quiz_id: Number(filters?.quiz_id ?? quizzes[0]?.id ?? 0),
        question: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: '',
        category: 'rules',
        time_seconds: 20,
        image: null as File | null,
        remove_image: false,
    });

    const rows = questions.data ?? [];
    const imageCount = rows.filter((q) => q.image_url).length;
    const rulesCount = rows.filter((q) => q.category === 'rules').length;
    const signsCount = rows.filter((q) => q.category === 'signs').length;

    const applyFilters = (next: { quiz_id?: number | ''; search?: string; category?: string; has_image?: boolean }) => {
        const nextQuizId = next.quiz_id ?? quizId;
        const nextSearch = next.search ?? search;
        const nextCategory = next.category ?? category;
        const nextHasImage = next.has_image ?? hasImageOnly;

        if (next.quiz_id !== undefined) setQuizId(next.quiz_id);
        if (next.search !== undefined) setSearch(next.search);
        if (next.category !== undefined) setCategory(next.category);
        if (next.has_image !== undefined) setHasImageOnly(next.has_image);

        router.get('/admin/questions', {
            quiz_id: nextQuizId || undefined,
            search: nextSearch || undefined,
            category: nextCategory || undefined,
            has_image: nextHasImage ? 1 : undefined,
        }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const openCreate = () => {
        setEditing(null);
        setForm({
            quiz_id: Number(quizId || quizzes[0]?.id || 0),
            question: '',
            option_a: '',
            option_b: '',
            option_c: '',
            option_d: '',
            correct_option: '',
            category: 'rules',
            time_seconds: 20,
            image: null,
            remove_image: false,
        });
        setShowModal(true);
    };

    const openEdit = (q: QuestionRow) => {
        setEditing(q);
        setForm({
            quiz_id: q.quiz_id || quizzes[0]?.id || 0,
            question: q.question || '',
            option_a: q.option_a || '',
            option_b: q.option_b || '',
            option_c: q.option_c || '',
            option_d: q.option_d || '',
            correct_option: q.correct_option || '',
            category: q.category || 'rules',
            time_seconds: q.time_seconds || 20,
            image: null,
            remove_image: false,
        });
        setShowModal(true);
    };

    const submitForm = (e: React.FormEvent) => {
        e.preventDefault();
        const fd = new FormData();
        fd.append('quiz_id', String(form.quiz_id));
        fd.append('question', form.question);
        fd.append('option_a', form.option_a);
        fd.append('option_b', form.option_b);
        fd.append('option_c', form.option_c);
        fd.append('option_d', form.option_d);
        fd.append('correct_option', form.correct_option);
        fd.append('category', form.category);
        fd.append('time_seconds', String(form.time_seconds));
        fd.append('remove_image', form.remove_image ? '1' : '0');
        if (form.image) fd.append('image', form.image);
        if (editing) {
            fd.append('_method', 'PUT');
            router.post(`/admin/questions/${editing.id}`, fd);
        } else {
            router.post('/admin/questions', fd);
        }
        setShowModal(false);
    };

    const removeQuestion = (id: number) => {
        if (!confirm('Delete this question?')) return;
        router.delete(`/admin/questions/${id}`);
    };

    const quizLabel = (q: QuizOpt) => `${q.title}${q.course?.province?.name ? ` - ${q.course.province.name}` : ''}`;
    const categoryLabel = (value: string) => value === 'signs' ? 'Traffic signs' : 'Rules';

    return (
        <div className="space-y-6">
            <Head title="Question bank" />

            <section className="overflow-hidden rounded-[2rem] border border-sky-200/60 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.24),_transparent_28%),radial-gradient(circle_at_85%_18%,_rgba(250,204,21,0.18),_transparent_24%),linear-gradient(135deg,#0f172a_0%,#1d4ed8_48%,#0f766e_100%)] text-white shadow-[0_28px_80px_-34px_rgba(14,116,144,0.45)]">
                <div className="grid gap-8 px-6 py-8 lg:grid-cols-[1.45fr_0.95fr] lg:px-8">
                    <div className="space-y-4">
                        <Badge className="border border-white/15 bg-white/12 text-white hover:bg-white/12">Admin Question Bank</Badge>
                        <div className="space-y-2">
                            <h1 className="text-3xl font-semibold tracking-tight lg:text-4xl">Professional control center for questions and quiz quality.</h1>
                            <p className="max-w-2xl text-sm leading-6 text-sky-50/90">Filter content, manage image questions, and keep your province quiz bank clean from one polished workspace.</p>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                            <HeroPill label="Visible questions" value={String(rows.length)} meta="Current filtered view" />
                            <HeroPill label="Traffic signs" value={String(signsCount)} meta="Visual learning content" />
                            <HeroPill label="Image questions" value={String(imageCount)} meta="With uploaded visuals" />
                        </div>
                    </div>
                    <div className="rounded-[1.75rem] border border-white/15 bg-white/10 p-5 backdrop-blur">
                        <p className="text-sm font-medium text-sky-50">Question bank status</p>
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            <MiniMetric label="Quizzes" value={String(quizzes.length)} />
                            <MiniMetric label="Courses" value={String(courses.length)} />
                            <MiniMetric label="Rules" value={String(rulesCount)} />
                            <MiniMetric label="Signs" value={String(signsCount)} />
                        </div>
                        <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/20 p-4 text-sm leading-6 text-sky-50/80">
                            Use <span className="font-medium text-white">Traffic signs</span> for image-based questions so the live quiz shows the sign above the answers.
                        </div>
                        <Button type="button" onClick={openCreate} className="mt-5 w-full bg-white text-slate-900 hover:bg-slate-100">
                            <Plus className="mr-2 h-4 w-4" />
                            New question
                        </Button>
                    </div>
                </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatTile icon={Layers3} label="Question inventory" value={String(rows.length)} detail="Questions in this view" tone="from-sky-500/15 via-cyan-500/5 to-transparent" iconTone="bg-sky-100 text-sky-700" />
                <StatTile icon={ImageIcon} label="Image coverage" value={`${rows.length > 0 ? Math.round((imageCount / rows.length) * 100) : 0}%`} detail="Questions with visuals" tone="from-emerald-500/15 via-teal-500/5 to-transparent" iconTone="bg-emerald-100 text-emerald-700" />
                <StatTile icon={Filter} label="Rules questions" value={String(rulesCount)} detail="Rules and regulation items" tone="from-violet-500/15 via-fuchsia-500/5 to-transparent" iconTone="bg-violet-100 text-violet-700" />
                <StatTile icon={Search} label="Quiz sources" value={String(quizzes.length)} detail="Quiz banks in selector" tone="from-amber-500/15 via-orange-500/5 to-transparent" iconTone="bg-amber-100 text-amber-700" />
            </section>

            <Card className="border-slate-200 shadow-[0_22px_60px_-40px_rgba(15,23,42,0.35)]">
                <CardHeader className="pb-3">
                    <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <CardTitle>Filter and manage questions</CardTitle>
                            <CardDescription>Search, narrow results, and jump straight into editing.</CardDescription>
                        </div>
                        <Button type="button" onClick={openCreate}><Plus className="mr-2 h-4 w-4" />Add question</Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr_220px_auto] xl:grid-cols-[1.2fr_1fr_220px_auto_auto]">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">Search</label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <Input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyFilters({ search }); } }} placeholder="Search question text" className="pl-9" />
                                </div>
                                <Button type="button" variant="outline" onClick={() => applyFilters({ search })}>Find</Button>
                            </div>
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">Quiz</label>
                            <select value={quizId} onChange={(e) => applyFilters({ quiz_id: e.target.value ? Number(e.target.value) : '' })} className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100">
                                <option value="">All quizzes</option>
                                {quizzes.map((q) => <option key={q.id} value={q.id}>{quizLabel(q)}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">Category</label>
                            <select value={category} onChange={(e) => applyFilters({ category: e.target.value })} className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100">
                                <option value="">All</option>
                                <option value="rules">Rules</option>
                                <option value="signs">Traffic signs</option>
                            </select>
                        </div>
                        <label className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
                            <input type="checkbox" checked={hasImageOnly} onChange={(e) => applyFilters({ has_image: e.target.checked })} />
                            Image only
                        </label>
                        <Button type="button" className="hidden xl:flex" onClick={openCreate}><Plus className="mr-2 h-4 w-4" />New question</Button>
                    </div>
                </CardContent>
            </Card>

            <Card className="overflow-hidden border-slate-200 shadow-[0_22px_60px_-40px_rgba(15,23,42,0.35)]">
                <CardHeader className="border-b border-slate-100 bg-[linear-gradient(180deg,#ffffff,#f8fafc)]">
                    <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <CardTitle>Question bank</CardTitle>
                            <CardDescription>{rows.length} records in view across the selected filters.</CardDescription>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100">{rulesCount} rules</Badge>
                            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">{signsCount} traffic signs</Badge>
                            <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">{imageCount} with image</Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1120px] text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-5 py-4 font-medium">ID</th>
                                    <th className="px-5 py-4 font-medium">Preview</th>
                                    <th className="px-5 py-4 font-medium">Question</th>
                                    <th className="px-5 py-4 font-medium">Quiz</th>
                                    <th className="px-5 py-4 font-medium">Category</th>
                                    <th className="px-5 py-4 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((q) => (
                                    <tr key={q.id} className="border-b border-slate-100 transition-colors hover:bg-slate-50/80">
                                        <td className="px-5 py-4 font-medium text-slate-700">#{q.id}</td>
                                        <td className="px-5 py-4">
                                            {q.image_url ? <img src={q.image_url} alt="Question" className="h-16 w-24 rounded-xl border border-slate-200 object-cover shadow-sm" /> : <div className="flex h-16 w-24 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-400">No image</div>}
                                        </td>
                                        <td className="max-w-xl px-5 py-4">
                                            <p className="line-clamp-2 font-medium leading-6 text-slate-900">{q.question}</p>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-100">{q.time_seconds ?? 20}s</Badge>
                                                {q.image_url && <Badge className="bg-cyan-100 text-cyan-700 hover:bg-cyan-100">Image enabled</Badge>}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-slate-600">{q.quiz?.title ?? q.course?.title ?? 'Unassigned'}</td>
                                        <td className="px-5 py-4">
                                            <Badge className={q.category === 'signs' ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : 'bg-violet-100 text-violet-700 hover:bg-violet-100'}>{categoryLabel(q.category)}</Badge>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex gap-2">
                                                <Button type="button" size="sm" variant="outline" onClick={() => openEdit(q)}>Edit</Button>
                                                <Button type="button" size="sm" variant="destructive" onClick={() => removeQuestion(q.id)}>Delete</Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {rows.length === 0 && (
                        <div className="px-6 py-16 text-center">
                            <p className="text-lg font-medium text-slate-900">No questions match these filters.</p>
                            <p className="mt-2 text-sm text-slate-500">Try clearing one of the filters or create a new question.</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
                    <form onSubmit={submitForm} className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-2xl">
                        <div className="mb-6 flex items-start justify-between gap-4">
                            <div>
                                <h2 className="text-2xl font-semibold text-slate-950">{editing ? 'Edit question' : 'Create question'}</h2>
                                <p className="mt-1 text-sm text-slate-500">Build exam-style content with optional sign imagery.</p>
                            </div>
                            <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100">{editing ? 'Editing' : 'New'}</Badge>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Quiz">
                                <select value={form.quiz_id} onChange={(e) => setForm({ ...form, quiz_id: Number(e.target.value) })} className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100">
                                    {quizzes.map((q) => <option key={q.id} value={q.id}>{quizLabel(q)}</option>)}
                                </select>
                            </Field>
                            <Field label="Category">
                                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100">
                                    <option value="rules">Rules</option>
                                    <option value="signs">Traffic signs</option>
                                </select>
                            </Field>
                        </div>
                        <div className="mt-4">
                            <Field label="Question text">
                                <textarea value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className="min-h-28 w-full rounded-xl border border-slate-200 p-3 text-sm shadow-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100" />
                            </Field>
                        </div>
                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                            <Field label="Option A"><Input value={form.option_a} onChange={(e) => setForm({ ...form, option_a: e.target.value })} /></Field>
                            <Field label="Option B"><Input value={form.option_b} onChange={(e) => setForm({ ...form, option_b: e.target.value })} /></Field>
                            <Field label="Option C"><Input value={form.option_c} onChange={(e) => setForm({ ...form, option_c: e.target.value })} /></Field>
                            <Field label="Option D"><Input value={form.option_d} onChange={(e) => setForm({ ...form, option_d: e.target.value })} /></Field>
                        </div>
                        <div className="mt-4 grid gap-4 md:grid-cols-[220px_220px_1fr]">
                            <Field label="Correct option"><Input value={form.correct_option} onChange={(e) => setForm({ ...form, correct_option: e.target.value.toUpperCase() })} /></Field>
                            <Field label="Time (seconds)"><Input type="number" value={form.time_seconds} onChange={(e) => setForm({ ...form, time_seconds: parseInt(e.target.value || '20', 10) })} /></Field>
                        </div>
                        <div className="mt-6 rounded-2xl border border-dashed border-sky-200 bg-sky-50/60 p-4">
                            <p className="font-medium text-slate-900">Traffic sign image</p>
                            <p className="mt-1 text-sm text-slate-500">Upload a road-sign image for visual questions. It will appear above the answers on the live quiz.</p>
                            {editing?.image_url && !form.remove_image && !form.image && <div className="mt-4"><img src={editing.image_url} alt="Current question" className="max-h-56 rounded-xl border border-slate-200 object-contain" /></div>}
                            {form.image && <div className="mt-4 text-sm font-medium text-emerald-700">New image selected: {form.image.name}</div>}
                            {editing?.image_url && <label className="mt-4 flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={form.remove_image} onChange={(e) => setForm({ ...form, remove_image: e.target.checked, image: e.target.checked ? null : form.image })} />Remove current image</label>}
                            <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, image: e.target.files?.[0] ?? null, remove_image: false })} className="mt-4 block w-full text-sm text-slate-600" />
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
                            <Button type="submit">Save question</Button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

function HeroPill({ label, value, meta }: { label: string; value: string; meta: string }) {
    return <div className="rounded-2xl border border-white/12 bg-white/10 p-4 backdrop-blur"><p className="text-sm text-sky-50/80">{label}</p><p className="mt-2 text-2xl font-semibold text-white">{value}</p><p className="mt-1 text-xs text-sky-50/70">{meta}</p></div>;
}

function MiniMetric({ label, value }: { label: string; value: string }) {
    return <div className="rounded-2xl border border-white/10 bg-slate-950/20 p-4"><p className="text-xs uppercase tracking-wide text-sky-50/70">{label}</p><p className="mt-2 text-xl font-semibold text-white">{value}</p></div>;
}

function StatTile({ icon: Icon, label, value, detail, tone, iconTone }: { icon: typeof Layers3; label: string; value: string; detail: string; tone: string; iconTone: string }) {
    return <Card className={`border-slate-200 bg-gradient-to-br ${tone} shadow-sm`}><CardContent className="flex items-start justify-between p-6"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p><p className="mt-2 text-sm text-slate-500">{detail}</p></div><div className={`rounded-2xl p-3 ${iconTone}`}><Icon className="h-5 w-5" /></div></CardContent></Card>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return <label className="block"><span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>{children}</label>;
}
