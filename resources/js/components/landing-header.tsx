import { Link, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import DriverTestsLogo from '@/components/driver-tests-logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useInitials } from '@/hooks/use-initials';
import { books, contact, home, packages } from '@/routes';

interface LandingHeaderProps {
    showAuth?: boolean;
}

const LANGUAGES = [
    { code: 'en', label: 'English' },
    { code: 'ar', label: 'Arabic' },
    { code: 'hy', label: 'Armenian' },
    { code: 'bn', label: 'Bengali' },
    { code: 'yue', label: 'Chinese (Cantonese)' },
    { code: 'hr', label: 'Croatian' },
    { code: 'fa', label: 'Farsi' },
    { code: 'fi', label: 'Finnish' },
    { code: 'fr', label: 'French' },
    { code: 'de', label: 'German' },
    { code: 'el', label: 'Greek' },
    { code: 'hi', label: 'Hindi' },
    { code: 'it', label: 'Italian' },
    { code: 'ko', label: 'Korean' },
    { code: 'ku', label: 'Kurmanji' },
    { code: 'zh-CN', label: 'Mandarin' },
    { code: 'pl', label: 'Polish' },
    { code: 'pt', label: 'Portuguese' },
    { code: 'pa', label: 'Punjabi' },
    { code: 'ru', label: 'Russian' },
    { code: 'so', label: 'Somali' },
    { code: 'es', label: 'Spanish' },
    { code: 'ta', label: 'Tamil' },
    { code: 'th', label: 'Thai' },
    { code: 'ti', label: 'Tigrinya' },
    { code: 'tr', label: 'Turkish' },
    { code: 'uk', label: 'Ukrainian' },
    { code: 'ur', label: 'Urdu' },
    { code: 'vi', label: 'Vietnamese' },
] as const;

const COOKIE_NAME = 'googtrans';
const ELEMENT_ID = 'google_translate_element';

function setTranslateCookie(languageCode: string) {
    const value = languageCode === 'en' ? '/en/en' : `/en/${languageCode}`;
    document.cookie = `${COOKIE_NAME}=${value};path=/;max-age=31536000`;
}

function applyGoogleLanguage(languageCode: string) {
    const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');

    if (!combo) {
        return false;
    }

    combo.value = languageCode;
    combo.dispatchEvent(new Event('change'));

    return true;
}

function getSavedLanguage() {
    const cookie = document.cookie
        .split('; ')
        .find((entry) => entry.startsWith(`${COOKIE_NAME}=`));

    if (!cookie) {
        return 'en';
    }

    const value = decodeURIComponent(cookie.split('=')[1] ?? '');
    const match = value.match(/^\/en\/([^/]+)$/);

    return match?.[1] ?? 'en';
}

const LandingHeader: React.FC<LandingHeaderProps> = ({ showAuth = true }) => {
    const page = usePage();
    const { auth } = page.props;
    const getInitials = useInitials();

    const navigation = [
        { name: 'Home', href: home() },
        { name: 'Books', href: books() },
        { name: 'Packages', href: packages() },
        { name: 'Contact', href: contact() },
    ];

    const [language, setLanguage] = useState(getSavedLanguage);

    useEffect(() => {
        const saved = getSavedLanguage();

        const initialize = () => {
            if (!window.google?.translate?.TranslateElement) {
                return;
            }

            const mountNode = document.getElementById(ELEMENT_ID);

            if (!mountNode || mountNode.childElementCount > 0) {
                return;
            }

            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            new window.google.translate.TranslateElement(
                {
                    pageLanguage: 'en',
                    autoDisplay: false,
                    includedLanguages: LANGUAGES.map((i) => i.code).join(','),
                    layout: 0,
                },
                ELEMENT_ID,
            );

            window.__driverTestsTranslateReady = true;

            if (saved !== 'en') {
                window.setTimeout(() => applyGoogleLanguage(saved), 300);
            }
        };

        if (
            window.__driverTestsTranslateReady ||
            window.google?.translate?.TranslateElement
        ) {
            initialize();

            return;
        }

        window.googleTranslateElementInit = () => {
            initialize();
        };

        if (!window.__driverTestsTranslateLoading) {
            window.__driverTestsTranslateLoading = true;

            const script = document.createElement('script');
            script.src =
                'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
            script.async = true;
            document.body.appendChild(script);
        }
    }, []);

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 shadow-[0_15px_40px_-24px_rgba(15,23,42,0.24)] backdrop-blur-xl transition duration-300">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="flex items-center gap-3">
                            <div className="rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 p-2 shadow-sm">
                                <DriverTestsLogo size="lg" showText={false} />
                            </div>
                            <span className="hidden text-lg font-bold text-slate-900 sm:block">
                                BC Road Mastery
                            </span>
                        </Link>
                    </div>

                    <nav className="hidden md:flex md:items-center md:space-x-8">
                        {navigation.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className="group relative inline-block px-2 py-1 text-lg font-semibold text-slate-700 transition-colors duration-200 hover:text-violet-700"
                            >
                                <span className="relative z-10 transition duration-200 group-hover:text-violet-700">
                                    {item.name}
                                </span>
                                <span className="absolute inset-x-0 bottom-0 h-0.5 scale-x-0 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-transform duration-300 group-hover:scale-x-100" />
                            </Link>
                        ))}
                    </nav>

                    <div className="hidden items-center gap-6 md:flex">
                        <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
                            <label htmlFor="site-language" className="sr-only">
                                Language
                            </label>
                            <select
                                id="site-language"
                                value={language}
                                onChange={(e) => {
                                    const next = e.target.value;
                                    setLanguage(next);
                                    setTranslateCookie(next);

                                    if (next === 'en') {
                                        window.location.reload();

                                        return;
                                    }

                                    const applied = applyGoogleLanguage(next);

                                    if (!applied) {
                                        window.setTimeout(
                                            () => applyGoogleLanguage(next),
                                            300,
                                        );
                                    }
                                }}
                                className="min-w-[7.25rem] border-0 bg-transparent px-0 py-0 text-sm text-slate-700 ring-0 outline-none"
                            >
                                {LANGUAGES.map((l) => (
                                    <option key={l.code} value={l.code}>
                                        {l.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {showAuth &&
                            (auth.user ? (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="p-0">
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage
                                                    src={auth.user.avatar}
                                                    alt={auth.user.name}
                                                />
                                                <AvatarFallback>
                                                    {getInitials(
                                                        auth.user.name,
                                                    )}
                                                </AvatarFallback>
                                            </Avatar>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        className="w-56"
                                        align="end"
                                    >
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/dashboard"
                                                className="w-full"
                                            >
                                                Dashboard
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/profile"
                                                className="w-full"
                                            >
                                                Profile
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/logout"
                                                method="post"
                                                className="w-full"
                                            >
                                                Sign Out
                                            </Link>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-violet-200 hover:text-violet-700"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
                                    >
                                        Get started
                                    </Link>
                                </>
                            ))}
                    </div>

                    {/* Mobile */}
                    <div className="md:hidden">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <Menu className="h-6 w-6" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="w-72">
                                <SheetHeader>
                                    <SheetTitle>
                                        <DriverTestsLogo
                                            size="md"
                                            showText={true}
                                        />
                                    </SheetTitle>
                                </SheetHeader>
                                <nav className="mt-6 flex flex-col gap-3">
                                    {navigation.map((item) => (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className="block rounded-lg px-3 py-2 text-base font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-700"
                                        >
                                            {item.name}
                                        </Link>
                                    ))}
                                </nav>
                                <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
                                    <label
                                        htmlFor="site-language-mobile"
                                        className="mb-2 block text-xs font-semibold tracking-wide text-slate-500 uppercase"
                                    >
                                        Language
                                    </label>
                                    <select
                                        id="site-language-mobile"
                                        value={language}
                                        onChange={(e) => {
                                            const next = e.target.value;
                                            setLanguage(next);
                                            setTranslateCookie(next);

                                            if (next === 'en') {
                                                window.location.reload();

                                                return;
                                            }

                                            const applied =
                                                applyGoogleLanguage(next);

                                            if (!applied) {
                                                window.setTimeout(
                                                    () =>
                                                        applyGoogleLanguage(
                                                            next,
                                                        ),
                                                    300,
                                                );
                                            }
                                        }}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
                                    >
                                        {LANGUAGES.map((l) => (
                                            <option key={l.code} value={l.code}>
                                                {l.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="mt-6 border-t pt-4">
                                    {showAuth &&
                                        (auth.user ? (
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-10 w-10">
                                                    <AvatarImage
                                                        src={auth.user.avatar}
                                                        alt={auth.user.name}
                                                    />
                                                    <AvatarFallback>
                                                        {getInitials(
                                                            auth.user.name,
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <div className="font-semibold">
                                                        {auth.user.name}
                                                    </div>
                                                    <div className="text-sm text-slate-500">
                                                        {auth.user.email}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col gap-2">
                                                <Link
                                                    href="/login"
                                                    className="block rounded-lg border border-slate-200 bg-white px-3 py-2 text-center text-sm font-medium text-slate-700 shadow-sm"
                                                >
                                                    Log in
                                                </Link>
                                                <Link
                                                    href="/register"
                                                    className="block rounded bg-violet-600 px-3 py-2 text-center text-sm font-semibold text-white"
                                                >
                                                    Get started
                                                </Link>
                                            </div>
                                        ))}
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </div>
            <div id={ELEMENT_ID} className="hidden" />
        </header>
    );
};

export default LandingHeader;
