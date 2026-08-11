import { createInertiaApp } from '@inertiajs/react';
import { Component } from 'react';
import type { ErrorInfo } from 'react';
import type { ReactNode } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AdminLayout from '@/layouts/admin-layout';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import LandingLayout from '@/layouts/landing-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

function PassthroughLayout({ children }: { children: ReactNode }) {
    return <>{children}</>;
}

function errorMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Unknown page load error.';
}

function escapeHtml(value: string) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function renderBootError(error: unknown) {
    console.error(error);

    const root = document.getElementById('app');

    if (!root) {
        return;
    }

    root.innerHTML = `
        <main style="min-height:100vh;background:#f8fafc;padding:40px 16px;font-family:Instrument Sans,ui-sans-serif,system-ui,sans-serif;">
            <section style="margin:0 auto;max-width:680px;border:1px solid #e2e8f0;border-radius:16px;background:white;padding:28px;box-shadow:0 20px 45px -35px rgba(15,23,42,.6);">
                <h1 style="margin:0;color:#0f172a;font-size:24px;">Page could not load</h1>
                <p style="margin:12px 0 0;color:#475569;line-height:1.6;">Refresh this page once. If it still appears, the message below shows what failed.</p>
                <pre style="margin-top:18px;white-space:pre-wrap;border-radius:12px;background:#f1f5f9;padding:14px;color:#334155;font-size:13px;">${escapeHtml(errorMessage(error))}</pre>
            </section>
        </main>
    `;
}

class AppErrorBoundary extends Component<
    { children: ReactNode },
    { error: Error | null }
> {
    state = { error: null };

    static getDerivedStateFromError(error: Error) {
        return { error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error(error, info);
    }

    render() {
        if (this.state.error) {
            return (
                <main className="min-h-screen bg-slate-50 px-4 py-10">
                    <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                        <h1 className="text-2xl font-bold text-slate-950">
                            Page could not load
                        </h1>
                        <p className="mt-3 text-slate-600">
                            Refresh this page once. If it still appears, the
                            message below shows what failed.
                        </p>
                        <pre className="mt-5 rounded-xl bg-slate-100 p-4 text-sm whitespace-pre-wrap text-slate-700">
                            {this.state.error.message}
                        </pre>
                    </section>
                </main>
            );
        }

        return this.props.children;
    }
}

void createInertiaApp({
    pages: {
        path: './pages',
        extension: ['.tsx', '.jsx'],
    },
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
                return LandingLayout;
            case name === 'HomePage':
            case name === 'Packages':
            case name === 'Provinces':
            case name === 'Books':
            case name === 'Contact':
            case name === 'ProvinceLanding':
            case name === 'PremiumSuccess':
            case name === 'QuizPage':
            case name === 'QuizResults':
            case name.startsWith('subscribe/'):
                return PassthroughLayout;
            case name.startsWith('admin/'):
                return AdminLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                <AppErrorBoundary>{app}</AppErrorBoundary>
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
}).catch(renderBootError);

initializeTheme();
