import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Crown,
    Download,
    FileCheck2,
    Lock,
    MapPinned,
    ShieldCheck,
} from 'lucide-react';
import React from 'react';
import LandingLayout from '@/layouts/landing-layout';

type BookProvince = {
    id: number;
    name: string;
    slug: string;
    code: string;
    hasBook: boolean;
    canAccess: boolean;
    lockedReason: 'missing' | 'login' | 'premium' | 'province' | null;
    downloadUrl: string | null;
    cheatsheetDownloadUrl: string | null;
    book: {
        id: number;
        title: string;
        originalFilename: string | null;
        sizeLabel: string | null;
        uploadedAt: string | null;
        coverImageUrl: string | null;
        cheatsheetOriginalFilename: string | null;
        cheatsheetSizeLabel: string | null;
    } | null;
};

export default function Books({
    province,
    isAuthenticated,
    isPremiumUser,
    loginUrl,
    packagesUrl,
}: {
    province: BookProvince | null;
    isAuthenticated: boolean;
    isPremiumUser: boolean;
    loginUrl: string;
    packagesUrl: string;
}) {
    const selectedProvince = province;

    const lockedText = selectedProvince
        ? lockMessage(selectedProvince.lockedReason)
        : null;

    const actionHref = selectedProvince?.canAccess
        ? selectedProvince.downloadUrl
        : selectedProvince?.lockedReason === 'login'
          ? loginUrl
          : selectedProvince?.lockedReason === 'premium'
            ? packagesUrl
            : null;
    const selectedBookTitle =
        selectedProvince?.book?.title ??
        (selectedProvince
            ? `${selectedProvince.name} Driver Book`
            : 'Province Driver Book');
    const selectedBookMeta = selectedProvince?.book
        ? [
              selectedProvince.name,
              selectedProvince.book.sizeLabel ?? 'PDF',
              selectedProvince.book.uploadedAt
                  ? `Updated ${selectedProvince.book.uploadedAt}`
                  : null,
          ]
              .filter(Boolean)
              .join(' · ')
        : selectedProvince
          ? `${selectedProvince.name} book is not uploaded yet.`
          : 'Select a province to see the available book.';

    return (
        <LandingLayout>
            <Head title="Province Books" />

            <section className="bg-[radial-gradient(circle_at_12%_12%,_rgba(37,99,235,0.15),_transparent_30%),radial-gradient(circle_at_90%_0%,_rgba(20,184,166,0.14),_transparent_28%),linear-gradient(180deg,#ffffff_0%,#eef6ff_100%)] py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-3xl">
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/90 px-4 py-2 text-xs font-semibold tracking-[0.22em] text-blue-700 uppercase shadow-sm">
                                <BookOpen className="h-4 w-4" />
                                Premium study library
                            </div>
                            <h1 className="text-4xl font-black tracking-tight text-slate-950 md:text-6xl">
                                Province driver books
                            </h1>
                            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                                Choose a province and download the premium PDF
                                study book assigned to that catalog.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:w-[28rem]">
                            <FeaturePill
                                icon={ShieldCheck}
                                title="Premium gated"
                                detail="Protected account download"
                            />
                            <FeaturePill
                                icon={MapPinned}
                                title="Province specific"
                                detail="Separate book per province"
                            />
                        </div>
                    </div>

                    <div className="grid gap-8 rounded-[2rem] border border-slate-200 bg-white p-4 shadow-[0_30px_90px_-50px_rgba(15,23,42,0.55)] md:p-6 lg:grid-cols-[22rem_1fr]">
                        <div className="relative mx-auto w-full max-w-[18rem] lg:max-w-none">
                            <div className="absolute inset-y-8 -right-4 hidden w-8 rounded-r-2xl bg-slate-300/70 blur-[1px] lg:block" />
                            <div className="relative overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-100 shadow-[0_26px_70px_-32px_rgba(15,23,42,0.75)]">
                                <div className="aspect-[3/4] bg-[linear-gradient(135deg,#dbeafe,#f8fafc)]">
                                    {selectedProvince?.book?.coverImageUrl ? (
                                        <img
                                            src={
                                                selectedProvince.book
                                                    .coverImageUrl
                                            }
                                            alt={`${selectedProvince.name} book cover`}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-blue-700">
                                            <BookOpen className="h-14 w-14" />
                                            <div className="mt-4 text-sm font-bold tracking-[0.18em] uppercase">
                                                Driver Book
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent p-5 text-white">
                                    <div className="text-xs font-bold tracking-[0.2em] uppercase opacity-80">
                                        {selectedProvince?.code ?? 'Book'}
                                    </div>
                                    <div className="mt-1 line-clamp-2 text-lg font-bold">
                                        {selectedBookTitle}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex min-w-0 flex-col">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {selectedProvince && (
                                            <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-bold tracking-[0.18em] text-blue-700 uppercase">
                                                {selectedProvince.code}
                                            </span>
                                        )}
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                                                selectedProvince?.canAccess
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : 'bg-amber-100 text-amber-700'
                                            }`}
                                        >
                                            {selectedProvince?.canAccess ? (
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                            ) : (
                                                <Lock className="h-3.5 w-3.5" />
                                            )}
                                            {selectedProvince?.canAccess
                                                ? 'Ready'
                                                : 'Locked'}
                                        </span>
                                    </div>
                                    <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950">
                                        {selectedBookTitle}
                                    </h2>
                                    <p className="mt-3 text-sm leading-6 text-slate-600">
                                        {selectedBookMeta}
                                    </p>
                                </div>


                            </div>

                            <div className="mt-8 grid gap-3 sm:grid-cols-3">
                                <StatusTile
                                    icon={Crown}
                                    label="Account"
                                    value={
                                        isAuthenticated
                                            ? isPremiumUser
                                                ? 'Premium'
                                                : 'Free'
                                            : 'Guest'
                                    }
                                />
                                <StatusTile
                                    icon={FileCheck2}
                                    label="Book file"
                                    value={
                                        selectedProvince?.hasBook
                                            ? 'Uploaded'
                                            : 'Not uploaded'
                                    }
                                />
                                <StatusTile
                                    icon={ShieldCheck}
                                    label="Access"
                                    value={
                                        selectedProvince?.canAccess
                                            ? 'Unlocked'
                                            : 'Restricted'
                                    }
                                />
                            </div>

                            {lockedText && (
                                <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                                    {lockedText}
                                </div>
                            )}

                            <div className="mt-auto pt-8">
                                <div className="rounded-3xl border border-slate-200 bg-[linear-gradient(180deg,#f8fafc,#ffffff)] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                                                selectedProvince?.canAccess
                                                    ? 'bg-blue-100 text-blue-700'
                                                    : 'bg-slate-200 text-slate-600'
                                            }`}
                                        >
                                            {selectedProvince?.canAccess ? (
                                                <Download className="h-5 w-5" />
                                            ) : (
                                                <Lock className="h-5 w-5" />
                                            )}
                                        </div>
                                        <div>
                                            <div className="font-bold text-slate-950">
                                                {selectedProvince?.canAccess
                                                    ? 'Download premium PDF'
                                                    : 'Premium access required'}
                                            </div>
                                            <div className="mt-1 text-sm text-slate-500">
                                                {selectedProvince?.canAccess
                                                    ? 'Secure province-specific study book'
                                                    : 'Upgrade or sign in to unlock this book'}
                                            </div>
                                        </div>
                                    </div>

                                    {actionHref &&
                                        (selectedProvince?.canAccess ? (
                                            <a
                                                href={actionHref}
                                                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-bold text-white shadow-lg shadow-slate-950/15 transition hover:bg-blue-700 sm:mt-0 sm:w-auto"
                                            >
                                                <Download className="h-4 w-4" />
                                                Download
                                            </a>
                                        ) : (
                                            <Link
                                                href={actionHref}
                                                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-bold text-white shadow-lg shadow-slate-950/15 transition hover:bg-blue-700 sm:mt-0 sm:w-auto"
                                            >
                                                <Lock className="h-4 w-4" />
                                                {selectedProvince?.lockedReason ===
                                                'login'
                                                    ? 'Log in'
                                                    : 'Unlock'}
                                            </Link>
                                        ))}
                                </div>

                                {selectedProvince?.book?.cheatsheetOriginalFilename && (
                                    <div className="mt-4 rounded-3xl border border-slate-200 bg-[linear-gradient(180deg,#f8fafc,#ffffff)] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4 shadow-sm">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                                                    selectedProvince?.canAccess
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : 'bg-slate-200 text-slate-600'
                                                }`}
                                            >
                                                {selectedProvince?.canAccess ? (
                                                    <Download className="h-5 w-5" />
                                                ) : (
                                                    <Lock className="h-5 w-5" />
                                                )}
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-950">
                                                    {selectedProvince?.canAccess
                                                        ? 'Download quiz cheatsheet PDF'
                                                        : 'Cheatsheet locked'}
                                                </div>
                                                <div className="mt-1 text-sm text-slate-500">
                                                    {selectedProvince?.canAccess
                                                        ? `Secure cheatsheet (${selectedProvince.book.cheatsheetSizeLabel || 'PDF'})`
                                                        : 'Upgrade or sign in to unlock the cheatsheet'}
                                                </div>
                                            </div>
                                        </div>

                                        {selectedProvince?.canAccess ? (
                                            <a
                                                href={selectedProvince.cheatsheetDownloadUrl ?? '#'}
                                                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-600/15 transition hover:bg-emerald-700 sm:mt-0 sm:w-auto"
                                            >
                                                <Download className="h-4 w-4" />
                                                Download
                                            </a>
                                        ) : (
                                            actionHref && (
                                                <Link
                                                    href={actionHref}
                                                    className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-bold text-white shadow-lg shadow-slate-950/15 transition hover:bg-blue-700 sm:mt-0 sm:w-auto"
                                                >
                                                    <Lock className="h-4 w-4" />
                                                    {selectedProvince?.lockedReason === 'login' ? 'Log in' : 'Unlock'}
                                                </Link>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-10">
                        <div className="mb-4 flex items-center justify-between gap-4">
                            <h2 className="text-xl font-bold text-slate-950">
                                British Columbia Driver Book
                            </h2>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {selectedProvince && (
                            <div
                                className="group rounded-2xl border border-blue-300 bg-blue-50 p-4 text-left shadow-sm"
                            >
                                <div className="mb-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                    <div className="aspect-[4/3]">
                                        {selectedProvince.book?.coverImageUrl ? (
                                            <img
                                                src={
                                                    selectedProvince.book.coverImageUrl
                                                }
                                                alt={`${selectedProvince.name} cover`}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center text-blue-600">
                                                <BookOpen className="h-8 w-8" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="text-xs font-bold tracking-[0.18em] text-blue-700 uppercase">
                                            {selectedProvince.code}
                                        </div>
                                        <div className="mt-2 font-semibold text-slate-950">
                                            {selectedProvince.name}
                                        </div>
                                    </div>
                                    {selectedProvince.canAccess ? (
                                        <ArrowRight className="h-5 w-5 text-blue-600" />
                                    ) : (
                                        <Lock className="h-5 w-5 text-amber-500" />
                                    )}
                                </div>
                                <div className="mt-4 text-sm text-slate-600">
                                    {selectedProvince.hasBook
                                        ? selectedProvince.canAccess
                                            ? 'Ready to download'
                                            : 'Premium access required'
                                        : 'Book not uploaded'}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </LandingLayout>
    );
}

function FeaturePill({
    icon: Icon,
    title,
    detail,
}: {
    icon: React.ElementType;
    title: string;
    detail: string;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
            <Icon className="mb-3 h-5 w-5 text-blue-600" />
            <div className="font-semibold text-slate-950">{title}</div>
            <div className="mt-1 text-sm text-slate-600">{detail}</div>
        </div>
    );
}

function StatusTile({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ElementType;
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Icon className="mb-2 h-4 w-4 text-blue-600" />
            <div className="text-xs font-semibold tracking-[0.16em] text-slate-400 uppercase">
                {label}
            </div>
            <div className="mt-1 font-bold text-slate-950">{value}</div>
        </div>
    );
}

function lockMessage(reason: BookProvince['lockedReason']) {
    switch (reason) {
        case 'missing':
            return 'This province book has not been uploaded yet.';
        case 'login':
            return 'Log in with a premium account to open this book.';
        case 'premium':
            return 'Upgrade to Premium to access province books.';
        case 'province':
            return 'Your account is assigned to a different province.';
        default:
            return null;
    }
}
