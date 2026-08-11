import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Mail, MessageCircle, ShieldCheck, Clock3 } from 'lucide-react';
import LandingLayout from '@/layouts/landing-layout';

export default function Contact({ supportEmail }: { supportEmail: string }) {
    const [form, setForm] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });

    const mailto = `mailto:${supportEmail}?subject=${encodeURIComponent('DriverTests support request')}`;

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const subject = encodeURIComponent(
            form.subject.trim() || 'DriverTests support request',
        );
        const body = encodeURIComponent(
            `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\n\n${form.message.trim()}`,
        );

        window.location.href = `mailto:${supportEmail}?subject=${subject}&body=${body}`;
    };

    return (
        <LandingLayout>
            <Head title="Contact Us" />

            <section className="bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.15),_transparent_32%),linear-gradient(180deg,#ffffff_0%,#eef6ff_100%)] py-16">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
                        <div>
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white/80 px-4 py-2 text-xs font-semibold tracking-[0.22em] text-cyan-700 uppercase shadow-sm">
                                <MessageCircle className="h-4 w-4" />
                                Contact us
                            </div>
                            <h1 className="text-4xl font-black tracking-tight text-slate-950 md:text-5xl">
                                Need help with a province, quiz, or billing question?
                            </h1>
                            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                                Send a message and we’ll route it to the right team. For faster support, include the province name and the quiz or page you were viewing.
                            </p>

                            <div className="mt-8 space-y-4">
                                <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                                    <Mail className="mt-1 h-5 w-5 text-blue-600" />
                                    <div>
                                        <div className="font-semibold text-slate-950">Email</div>
                                        <a href={mailto} className="text-sm text-blue-700 hover:text-blue-800">
                                            {supportEmail}
                                        </a>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                                    <Clock3 className="mt-1 h-5 w-5 text-blue-600" />
                                    <div>
                                        <div className="font-semibold text-slate-950">Response time</div>
                                        <p className="text-sm text-slate-600">
                                            We typically respond within 1 business day.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-2xl font-bold text-slate-950">What to include</h2>
                            <div className="mt-6 space-y-4 text-sm text-slate-600">
                                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
                                    <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-600" />
                                    <p>Province name and page URL if your question is about a landing page or quiz list.</p>
                                </div>
                                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
                                    <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-600" />
                                    <p>Billing details and the purchase date if your message is about a subscription.</p>
                                </div>
                                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
                                    <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-600" />
                                    <p>Any error text or screenshot if you ran into a technical issue.</p>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <label className="block">
                                        <span className="text-sm font-medium text-slate-900">Name</span>
                                        <input
                                            value={form.name}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    name: e.target.value,
                                                }))
                                            }
                                            type="text"
                                            placeholder="Your name"
                                            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                        />
                                    </label>
                                    <label className="block">
                                        <span className="text-sm font-medium text-slate-900">Email</span>
                                        <input
                                            value={form.email}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    email: e.target.value,
                                                }))
                                            }
                                            type="email"
                                            placeholder="you@example.com"
                                            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                        />
                                    </label>
                                </div>
                                <label className="block">
                                    <span className="text-sm font-medium text-slate-900">Subject</span>
                                    <input
                                        value={form.subject}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                subject: e.target.value,
                                            }))
                                        }
                                        type="text"
                                        placeholder="Subject"
                                        className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm font-medium text-slate-900">Message</span>
                                    <textarea
                                        value={form.message}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                message: e.target.value,
                                            }))
                                        }
                                        rows={5}
                                        placeholder="Tell us how we can help"
                                        className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                    />
                                </label>
                                <button
                                    type="submit"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                                >
                                    Send message
                                    <Mail className="h-4 w-4" />
                                </button>
                            </form>

                            <a
                                href={mailto}
                                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-200"
                            >
                                Or email support directly
                                <Mail className="h-4 w-4" />
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </LandingLayout>
    );
}