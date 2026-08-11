import { Head, router } from '@inertiajs/react';
import {
    BookOpen,
    CheckCircle2,
    FileText,
    Lock,
    Trash2,
    Upload,
} from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';

type ProvinceRow = {
    id: number;
    name: string;
    slug: string;
    code: string;
    book: {
        id: number;
        title: string;
        originalFilename: string | null;
        sizeLabel: string | null;
        uploadedAt: string | null;
        uploadedBy: string | null;
        coverImageUrl: string | null;
        coverOriginalFilename: string | null;
        coverSizeLabel: string | null;
        cheatsheetOriginalFilename: string | null;
        cheatsheetSizeLabel: string | null;
    } | null;
};

export default function ProvinceBooks({
    province,
}: {
    province: ProvinceRow;
}) {
    const provinceId = province.id;
    const [title, setTitle] = useState('');
    const [book, setBook] = useState<File | null>(null);
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [cheatsheet, setCheatsheet] = useState<File | null>(null);
    const [processing, setProcessing] = useState(false);

    const [bookError, setBookError] = useState<string | null>(null);
    const [coverError, setCoverError] = useState<string | null>(null);
    const [cheatsheetError, setCheatsheetError] = useState<string | null>(null);

    const selectedProvince = province;
    const canSubmit = Boolean(
        provinceId &&
        (book || coverImage || cheatsheet) &&
        (selectedProvince?.book || book) &&
        !bookError && !coverError && !cheatsheetError
    );

    const uploadBook = (event: React.FormEvent) => {
        event.preventDefault();

        if (!provinceId || (!book && !coverImage && !cheatsheet)) {
            return;
        }

        const data = new FormData();
        data.append('province_id', String(provinceId));
        data.append('title', title);

        if (book) {
            data.append('book', book);
        }

        if (coverImage) {
            data.append('cover_image', coverImage);
        }

        if (cheatsheet) {
            data.append('cheatsheet', cheatsheet);
        }

        setProcessing(true);

        router.post('/admin/books', data, {
            forceFormData: true,
            preserveScroll: true,
            onFinish: () => setProcessing(false),
            onSuccess: () => {
                setTitle('');
                setBook(null);
                setCoverImage(null);
                setCheatsheet(null);
            },
        });
    };

    const removeBook = (bookId: number) => {
        if (!confirm('Remove this province book?')) {
            return;
        }

        router.delete(`/admin/books/${bookId}`, {
            preserveScroll: true,
        });
    };

    return (
        <div className="space-y-6">
            <Head title="Province Books" />

            <section className="overflow-hidden rounded-[2rem] border border-blue-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.24),_transparent_28%),linear-gradient(135deg,#0f172a_0%,#1d4ed8_48%,#0f766e_100%)] text-white shadow-[0_28px_80px_-36px_rgba(14,116,144,0.5)]">
                <div className="grid gap-8 px-6 py-8 lg:grid-cols-[1.25fr_0.9fr] lg:px-8">
                    <div>
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-[0.2em] uppercase">
                            <BookOpen className="h-4 w-4" />
                            Premium book library
                        </div>
                        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight lg:text-4xl">
                            Upload one premium driver book per province.
                        </h1>
                        <p className="mt-4 max-w-2xl text-sm leading-6 text-blue-50/90">
                            Books are stored privately and served only through
                            the premium access route.
                        </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                        <HeroMetric
                            label="Province"
                            value={province.name}
                        />
                        <HeroMetric
                            label="Status"
                            value={province.book ? "Uploaded" : "Not uploaded"}
                        />
                        <HeroMetric label="Premium gated" value="100%" />
                    </div>
                </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
                <form
                    onSubmit={uploadBook}
                    className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                    <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-2xl bg-blue-100 p-3 text-blue-700">
                            <Upload className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-950">
                                Upload book
                            </h2>
                            <p className="text-sm text-slate-600">
                                PDF files up to 50 MB, cover images up to 5 MB.
                            </p>
                        </div>
                    </div>

                    {selectedProvince?.book?.coverImageUrl && (
                        <div className="mb-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                            <img
                                src={selectedProvince.book.coverImageUrl}
                                alt={`${selectedProvince.name} book cover`}
                                className="h-44 w-full object-cover"
                            />
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label
                                htmlFor="title"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Book title
                            </label>
                            <input
                                id="title"
                                value={title}
                                onChange={(event) =>
                                    setTitle(event.target.value)
                                }
                                placeholder={
                                    selectedProvince
                                        ? `${selectedProvince.name} Driver Book`
                                        : 'Driver Book'
                                }
                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="book"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                PDF book
                            </label>
                            <input
                                id="book"
                                type="file"
                                accept="application/pdf,.pdf"
                                onChange={(event) => {
                                    const file = event.target.files?.[0] ?? null;
                                    if (file && file.size > 50 * 1024 * 1024) {
                                        setBookError('Book PDF size must not exceed 50 MB.');
                                        setBook(null);
                                    } else {
                                        setBookError(null);
                                        setBook(file);
                                    }
                                }}
                                className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-950 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
                            />
                            {bookError && (
                                <p className="mt-2 text-sm font-medium text-red-600">{bookError}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="cover_image"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Book profile image
                            </label>
                            <input
                                id="cover_image"
                                type="file"
                                accept="image/*"
                                onChange={(event) => {
                                    const file = event.target.files?.[0] ?? null;
                                    if (file && file.size > 5 * 1024 * 1024) {
                                        setCoverError('Cover image size must not exceed 5 MB.');
                                        setCoverImage(null);
                                    } else {
                                        setCoverError(null);
                                        setCoverImage(file);
                                    }
                                }}
                                className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
                            />
                            {coverError && (
                                <p className="mt-2 text-sm font-medium text-red-600">{coverError}</p>
                            )}
                            <p className="mt-2 text-xs text-slate-500">
                                This image appears on the user Books page.
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="cheatsheet"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                PDF cheatsheet
                            </label>
                            <input
                                id="cheatsheet"
                                type="file"
                                accept="application/pdf,.pdf"
                                onChange={(event) => {
                                    const file = event.target.files?.[0] ?? null;
                                    if (file && file.size > 50 * 1024 * 1024) {
                                        setCheatsheetError('Cheatsheet PDF size must not exceed 50 MB.');
                                        setCheatsheet(null);
                                    } else {
                                        setCheatsheetError(null);
                                        setCheatsheet(file);
                                    }
                                }}
                                className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
                            />
                            {cheatsheetError && (
                                <p className="mt-2 text-sm font-medium text-red-600">{cheatsheetError}</p>
                            )}
                            <p className="mt-2 text-xs text-slate-500">
                                Optional PDF cheatsheet for offline review.
                            </p>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={!canSubmit || processing}
                        className="mt-6 w-full"
                    >
                        <Upload className="h-4 w-4" />
                        {selectedProvince?.book ? 'Save book' : 'Upload book'}
                    </Button>
                </form>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-bold text-slate-950">
                                British Columbia Book Status
                            </h2>
                            <p className="text-sm text-slate-600">
                                Current premium book status.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div
                            key={province.id}
                            className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                        >
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-start gap-3">
                                    <div className="h-16 w-12 overflow-hidden rounded-xl border border-slate-200 bg-white">
                                        {province.book?.coverImageUrl ? (
                                            <img
                                                src={
                                                    province.book
                                                        .coverImageUrl
                                                }
                                                alt={`${province.name} cover`}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : province.book ? (
                                            <div className="flex h-full w-full items-center justify-center bg-emerald-100 text-emerald-700">
                                                <FileText className="h-5 w-5" />
                                            </div>
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center bg-amber-100 text-amber-700">
                                                <Lock className="h-5 w-5" />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <div className="font-semibold text-slate-950">
                                            {province.name}
                                        </div>
                                        <div className="text-sm text-slate-600">
                                            {province.book
                                                ? province.book.title
                                                : 'No book uploaded'}
                                        </div>
                                        {province.book && (
                                            <div className="mt-1 text-xs text-slate-500 space-y-0.5">
                                                <div>
                                                    Book: {province.book.originalFilename ?? 'PDF'}
                                                    {province.book.sizeLabel ? ` (${province.book.sizeLabel})` : ''}
                                                </div>
                                                {province.book.coverOriginalFilename && (
                                                    <div>
                                                        Cover: {province.book.coverOriginalFilename}
                                                    </div>
                                                )}
                                                {province.book.cheatsheetOriginalFilename && (
                                                    <div>
                                                        Cheatsheet: {province.book.cheatsheetOriginalFilename}
                                                        {province.book.cheatsheetSizeLabel ? ` (${province.book.cheatsheetSizeLabel})` : ''}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    {province.book ? (
                                        <>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                Uploaded
                                            </span>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    removeBook(
                                                        province.book!.id,
                                                    )
                                                }
                                            >
                                                <Trash2 className="h-4 w-4" />
                                                Remove
                                            </Button>
                                        </>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                                            <Lock className="h-3.5 w-3.5" />
                                            Not uploaded
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

function HeroMetric({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
            <div className="text-xs font-semibold tracking-[0.18em] text-blue-100 uppercase">
                {label}
            </div>
            <div className="mt-1 text-2xl font-bold text-white">{value}</div>
        </div>
    );
}
