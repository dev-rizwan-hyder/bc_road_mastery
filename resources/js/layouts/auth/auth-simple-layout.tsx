import { Link } from '@inertiajs/react';
import { ClipboardCheck, MapPinned, ShieldCheck } from 'lucide-react';
import DriverTestsLogo from '@/components/driver-tests-logo';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const highlights = [
    {
        icon: ClipboardCheck,
        label: 'Exam-style practice',
        value: '270+ questions',
    },
    {
        icon: MapPinned,
        label: 'Province coverage',
        value: 'Canada-wide',
    },
    {
        icon: ShieldCheck,
        label: 'Account progress',
        value: 'Saved securely',
    },
];

const licenceCards = [
    {
        alt: 'Ontario driver licence sample',
        className: 'left-2 top-3 w-72 rotate-[-4deg]',
        src: '/images/province-dl/ontario.png',
    },
    {
        alt: 'Alberta driver licence sample',
        className: 'right-4 top-16 w-64 rotate-[5deg]',
        src: '/images/province-dl/alberta.png',
    },
    {
        alt: 'British Columbia driver licence sample',
        className: 'left-24 bottom-4 w-72 rotate-[2deg]',
        src: '/images/province-dl/british-columbia.png',
    },
];

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <main className="min-h-svh bg-slate-50 text-slate-950">
            <div className="grid min-h-svh lg:grid-cols-2">
                <aside className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col xl:p-14">
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,#0f172a_0%,#1d4ed8_54%,#0f766e_100%)]" />
                    <div className="absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:44px_44px] opacity-20" />

                    <div className="relative z-10 flex h-full flex-col">
                        <Link
                            href={home()}
                            className="inline-flex w-fit items-center gap-3 rounded-lg border border-white/20 bg-white/10 px-3 py-2 font-semibold text-white shadow-sm backdrop-blur"
                        >
                            <DriverTestsLogo size="md" />
                            <span>DriverTests</span>
                        </Link>

                        <div className="mt-auto max-w-xl pb-8">
                            <h2 className="max-w-lg text-4xl leading-tight font-bold text-white xl:text-5xl">
                                Your practice history, quizzes, and progress in
                                one clean workspace.
                            </h2>
                            <p className="mt-5 max-w-lg text-base leading-7 text-blue-50/85">
                                Sign in to continue studying with focused
                                practice, province-specific material, and saved
                                results.
                            </p>

                            <div className="mt-8 grid gap-3 sm:grid-cols-3">
                                {highlights.map(
                                    ({ icon: Icon, label, value }) => (
                                        <div
                                            key={label}
                                            className="rounded-lg border border-white/15 bg-white/10 p-4 backdrop-blur"
                                        >
                                            <Icon className="mb-3 size-5 text-emerald-300" />
                                            <div className="text-sm font-semibold text-white">
                                                {value}
                                            </div>
                                            <div className="mt-1 text-xs text-blue-50/75">
                                                {label}
                                            </div>
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>

                        <div className="relative h-64 max-w-2xl">
                            {licenceCards.map((card) => (
                                <img
                                    key={card.src}
                                    src={card.src}
                                    alt={card.alt}
                                    className={`absolute rounded-lg border border-white/30 bg-white shadow-2xl shadow-slate-950/35 ${card.className}`}
                                />
                            ))}
                        </div>
                    </div>
                </aside>

                <section className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.08),_transparent_34%),linear-gradient(180deg,#f8fafc_0%,#eef2f7_100%)] px-5 py-8 sm:px-6 lg:px-10">
                    <div className="absolute inset-y-0 left-0 hidden w-px bg-slate-200 lg:block" />

                    <div className="relative w-full max-w-[30rem]">
                        <Link
                            href={home()}
                            className="mb-8 flex items-center justify-center gap-3 font-semibold text-slate-950 lg:hidden"
                        >
                            <DriverTestsLogo size="md" />
                            <span>DriverTests</span>
                        </Link>

                        <div className="rounded-lg border border-slate-200/80 bg-white p-6 shadow-[0_30px_90px_-56px_rgba(15,23,42,0.85)] ring-1 ring-white sm:p-8">
                            <div className="mb-7 text-center">
                                <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-lg bg-blue-700 text-white shadow-lg shadow-blue-700/25">
                                    <ShieldCheck className="size-6" />
                                </div>

                                <div className="mb-3 inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold tracking-[0.14em] text-blue-700 uppercase">
                                    Secure access
                                </div>

                                <h1 className="text-2xl font-bold text-slate-950">
                                    {title}
                                </h1>
                                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                    {description}
                                </p>
                            </div>

                            {children}
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
