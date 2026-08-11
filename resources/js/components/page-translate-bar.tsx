import { useEffect, useMemo, useState } from 'react';

declare global {
    interface Window {
        google?: {
            translate?: {
                TranslateElement?: new (
                    options: Record<string, unknown>,
                    elementId: string,
                ) => unknown;
            };
        };
        googleTranslateElementInit?: () => void;
        __driverTestsTranslateReady?: boolean;
        __driverTestsTranslateLoading?: boolean;
    }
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

function applyGoogleLanguage(languageCode: string) {
    const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');

    if (!combo) {
        return false;
    }

    combo.value = languageCode;
    combo.dispatchEvent(new Event('change'));

    return true;
}

export default function PageTranslateBar() {
    const [language, setLanguage] = useState('en');
    const [ready, setReady] = useState(false);

    const languageLabels = useMemo(
        () => new Map<string, string>(LANGUAGES.map((item) => [item.code, item.label])),
        [],
    );

    useEffect(() => {
        const savedLanguage = getSavedLanguage();
        setLanguage(savedLanguage);

        const initializeWidget = () => {
            if (!window.google?.translate?.TranslateElement) {
                return;
            }

            const mountNode = document.getElementById(ELEMENT_ID);
            if (!mountNode || mountNode.childElementCount > 0) {
                setReady(true);
                return;
            }

            new window.google.translate.TranslateElement(
                {
                    pageLanguage: 'en',
                    autoDisplay: false,
                    includedLanguages: LANGUAGES.map((item) => item.code).join(','),
                    layout: 0,
                },
                ELEMENT_ID,
            );

            window.__driverTestsTranslateReady = true;
            setReady(true);

            if (savedLanguage !== 'en') {
                window.setTimeout(() => {
                    applyGoogleLanguage(savedLanguage);
                }, 300);
            }
        };

        if (window.__driverTestsTranslateReady || window.google?.translate?.TranslateElement) {
            initializeWidget();
            return;
        }

        window.googleTranslateElementInit = () => {
            initializeWidget();
        };

        if (!window.__driverTestsTranslateLoading) {
            window.__driverTestsTranslateLoading = true;
            const script = document.createElement('script');
            script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
            script.async = true;
            document.body.appendChild(script);
        }
    }, []);

    const onChange = (nextLanguage: string) => {
        setLanguage(nextLanguage);
        setTranslateCookie(nextLanguage);

        if (nextLanguage === 'en') {
            window.location.reload();
            return;
        }

        const applied = applyGoogleLanguage(nextLanguage);
        if (!applied) {
            window.setTimeout(() => {
                applyGoogleLanguage(nextLanguage);
            }, 300);
        }
    };

    return (
        <div className="notranslate">
            <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
                <div className="rounded-md border border-slate-200 bg-white/95 p-4 shadow-sm transition-shadow duration-200 lg:flex lg:items-center lg:justify-between">
                    <div className="mb-3 lg:mb-0">
                        <div className="text-xs font-semibold uppercase tracking-widest text-slate-600">Translate Page</div>
                        <p className="mt-1 text-sm text-slate-700">
                            Translate this page, including quiz questions, into one of the supported languages.
                        </p>
                    </div>

                    <div className="flex w-full items-center gap-3 sm:justify-end">
                        <label htmlFor="page-language" className="text-sm font-medium text-slate-600">
                            Language
                        </label>
                        <select
                            id="page-language"
                            value={language}
                            onChange={(event) => onChange(event.target.value)}
                            className="min-w-[12rem] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100"
                        >
                            {LANGUAGES.map((item) => (
                                <option key={item.code} value={item.code} className="text-slate-800">
                                    {item.label}
                                </option>
                            ))}
                        </select>

                        <div className="ml-2 text-sm text-slate-500">
                            {ready ? `Showing ${languageLabels.get(language) ?? 'English'}` : 'Loading translator...'}
                        </div>
                    </div>
                </div>
            </div>

            <div id={ELEMENT_ID} className="hidden" />
        </div>
    );
}