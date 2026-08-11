import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    Check,
    Clock,
    CreditCard,
    LockKeyhole,
    Shield,
    Users,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import LandingLayout from '@/layouts/landing-layout';

interface CheckoutPageProps {
    province: {
        slug: string;
        name: string;
        taxRate: number;
        taxLabel: string;
    };
    plan: {
        handle: string;
        name: string;
        subtitle: string;
        amount: number;
        price: string;
        oldPrice: string | null;
        save: string | null;
        badge: string | null;
        access_label: string;
        features: string[];
    };
    stripeConfigured: boolean;
    stripeMode: 'inline_card' | 'checkout_session' | 'payment_link' | null;
    stripePublishableKey: string | null;
    stripeSandbox: boolean;
    defaults: {
        contact_email?: string;
        billing_full_name?: string;
    };
}

type PageProps = {
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
        };
    };
};

type StripeCardChangeEvent = {
    complete: boolean;
    error?: {
        message?: string;
    };
};

type StripeCardElement = {
    mount: (element: HTMLElement) => void;
    destroy: () => void;
    on: (
        event: 'change',
        handler: (event: StripeCardChangeEvent) => void,
    ) => void;
};

type StripeElements = {
    create: (
        type: 'card',
        options?: Record<string, unknown>,
    ) => StripeCardElement;
};

type StripeInstance = {
    elements: () => StripeElements;
    confirmCardPayment: (
        clientSecret: string,
        data: {
            payment_method: {
                card: StripeCardElement;
                billing_details: {
                    name: string;
                    email: string;
                    phone?: string;
                    address: {
                        line1: string;
                        line2?: string;
                        city: string;
                        state: string;
                        postal_code: string;
                        country?: string;
                    };
                };
            };
        },
    ) => Promise<{
        error?: {
            message?: string;
        };
        paymentIntent?: {
            id: string;
            status: string;
        };
    }>;
};

declare global {
    interface Window {
        Stripe?: (publishableKey: string) => StripeInstance | null;
    }
}

const STRIPE_JS_SCRIPT_ID = 'stripe-js-v3';

function formatCad(amount: number) {
    return `$${amount.toFixed(2)}`;
}

function formatRate(rate: number) {
    return rate.toFixed(3).replace(/\.?0+$/, '');
}

function loadStripeJs() {
    if (window.Stripe) {
        return Promise.resolve();
    }

    const existingScript = document.getElementById(STRIPE_JS_SCRIPT_ID);

    if (existingScript) {
        return new Promise<void>((resolve, reject) => {
            existingScript.addEventListener('load', () => resolve(), {
                once: true,
            });
            existingScript.addEventListener(
                'error',
                () => reject(new Error('Stripe.js failed to load.')),
                { once: true },
            );
        });
    }

    return new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.id = STRIPE_JS_SCRIPT_ID;
        script.src = 'https://js.stripe.com/v3/';
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Stripe.js failed to load.'));
        document.body.appendChild(script);
    });
}

function getCsrfToken() {
    return (
        document
            .querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
            ?.getAttribute('content') ?? ''
    );
}

const SubscribeCheckoutPage: React.FC<CheckoutPageProps> = ({
    province,
    plan,
    stripeConfigured,
    stripeMode,
    stripePublishableKey,
    stripeSandbox,
    defaults,
}) => {
    const pageProps = usePage<PageProps>().props;
    const stripePaymentLabel =
        stripeMode === 'inline_card'
            ? 'Stripe'
            : stripeMode === 'checkout_session'
              ? 'Stripe Checkout'
              : stripeMode === 'payment_link'
                ? 'Stripe payment link'
                : 'Stripe';
    const isInlineCard = stripeMode === 'inline_card' && !!stripePublishableKey;

    const form = useForm({
        contact_email: defaults.contact_email ?? pageProps.auth.user.email,
        contact_phone: '',
        billing_full_name:
            defaults.billing_full_name ?? pageProps.auth.user.name,
        billing_address_line_1: '',
        billing_address_line_2: '',
        billing_city: '',
        billing_region: 'British Columbia',
        billing_postal_code: '',
        agree_to_terms: false,
    });
    const [paymentProcessing, setPaymentProcessing] = useState(false);
    const [checkoutError, setCheckoutError] = useState<string | null>(null);
    const [cardError, setCardError] = useState<string | null>(null);
    const [cardComplete, setCardComplete] = useState(false);
    const [stripeReady, setStripeReady] = useState(!isInlineCard);
    const stripeRef = useRef<StripeInstance | null>(null);
    const cardElementRef = useRef<StripeCardElement | null>(null);
    const cardMountRef = useRef<HTMLDivElement | null>(null);
    const isProcessing = paymentProcessing || form.processing;
    const selectedProvinceName = province.name;
    const selectedProvinceSlug = province.slug;
    const backHref = `/province/${selectedProvinceSlug}#choose-plan`;
    const subtotal = Number(plan.amount ?? plan.price);
    const taxRate = Number(province.taxRate ?? 0);
    const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
    const orderTotal = Math.round((subtotal + taxAmount) * 100) / 100;
    const subtotalLabel = formatCad(subtotal);
    const taxAmountLabel = formatCad(taxAmount);
    const orderTotalLabel = formatCad(orderTotal);
    const taxRateLabel = formatRate(taxRate);

    useEffect(() => {
        if (!isInlineCard || !stripePublishableKey) {
            return;
        }

        let cancelled = false;
        setStripeReady(false);
        setCheckoutError(null);

        loadStripeJs()
            .then(() => {
                if (cancelled || !window.Stripe || !cardMountRef.current) {
                    return;
                }

                const stripe = window.Stripe(stripePublishableKey);

                if (!stripe) {
                    setCheckoutError('Stripe could not initialize.');

                    return;
                }

                const elements = stripe.elements();
                const card = elements.create('card', {
                    hidePostalCode: true,
                    style: {
                        base: {
                            color: '#0f172a',
                            fontFamily:
                                'Instrument Sans, ui-sans-serif, system-ui, sans-serif',
                            fontSize: '15px',
                            fontSmoothing: 'antialiased',
                            '::placeholder': {
                                color: '#94a3b8',
                            },
                        },
                        invalid: {
                            color: '#dc2626',
                        },
                    },
                });

                card.on('change', (event) => {
                    setCardComplete(event.complete);
                    setCardError(event.error?.message ?? null);
                });
                card.mount(cardMountRef.current);

                stripeRef.current = stripe;
                cardElementRef.current = card;
                setStripeReady(true);
            })
            .catch(() => {
                if (!cancelled) {
                    setCheckoutError('Stripe card fields could not load.');
                }
            });

        return () => {
            cancelled = true;
            setStripeReady(false);
            setCardComplete(false);
            cardElementRef.current?.destroy();
            cardElementRef.current = null;
            stripeRef.current = null;
        };
    }, [isInlineCard, stripePublishableKey]);

    const applyValidationErrors = (
        errors: Record<string, string[] | string>,
    ) => {
        const normalizedErrors = Object.fromEntries(
            Object.entries(errors).map(([field, messages]) => [
                field,
                Array.isArray(messages) ? messages[0] : messages,
            ]),
        );

        form.setError(
            normalizedErrors as Record<keyof typeof form.data, string>,
        );
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setCheckoutError(null);

        if (!isInlineCard) {
            form.post(`/subscribe/checkout/${plan.handle}`);

            return;
        }

        if (!stripeRef.current || !cardElementRef.current || !stripeReady) {
            setCheckoutError('Card fields are still loading.');

            return;
        }

        if (!cardComplete) {
            setCardError('Enter a complete card number, expiry, and CVC.');

            return;
        }

        setPaymentProcessing(true);
        form.clearErrors();

        try {
            const response = await fetch(
                `/subscribe/payment-intent/${plan.handle}`,
                {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-TOKEN': getCsrfToken(),
                    },
                    body: JSON.stringify(form.data),
                },
            );
            const payload = await response.json();

            if (!response.ok) {
                if (payload.errors) {
                    applyValidationErrors(payload.errors);
                }

                setCheckoutError(
                    payload.message ??
                        'Payment could not be started. Check your details and try again.',
                );

                return;
            }

            const result = await stripeRef.current.confirmCardPayment(
                payload.clientSecret,
                {
                    payment_method: {
                        card: cardElementRef.current,
                        billing_details: {
                            name: form.data.billing_full_name,
                            email: form.data.contact_email,
                            phone: form.data.contact_phone || undefined,
                            address: {
                                line1: form.data.billing_address_line_1,
                                line2:
                                    form.data.billing_address_line_2 ||
                                    undefined,
                                city: form.data.billing_city,
                                state: form.data.billing_region,
                                postal_code: form.data.billing_postal_code,
                                country: 'CA',
                            },
                        },
                    },
                },
            );

            if (result.error) {
                setCheckoutError(
                    result.error.message ??
                        'Stripe could not confirm this card payment.',
                );

                return;
            }

            if (
                result.paymentIntent?.status === 'succeeded' ||
                result.paymentIntent?.status === 'processing'
            ) {
                window.location.href =
                    payload.successUrl ??
                    `/premium-success?payment_intent=${encodeURIComponent(result.paymentIntent.id)}`;

                return;
            }

            setCheckoutError(
                'Stripe returned an incomplete payment. Please try again.',
            );
        } catch {
            setCheckoutError(
                'Payment could not be completed. Check your connection and try again.',
            );
        } finally {
            setPaymentProcessing(false);
        }
    };

    const benefits = [
        {
            icon: Shield,
            title: 'Final sale',
            description:
                'Premium digital access is non-refundable once granted.',
        },
        {
            icon: Clock,
            title: 'Instant access',
            description: 'Access unlocks after Stripe confirms the payment.',
        },
        {
            icon: Users,
            title: 'Selected province',
            description: `Premium quizzes unlock for ${selectedProvinceName} only.`,
        },
    ];

    return (
        <LandingLayout>
            <Head title={`Secure Checkout - ${plan.name}`} />

            <section className="bg-[linear-gradient(180deg,#f8fbff_0%,#eef4ff_44%,#ffffff_100%)] py-14 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-3xl">
                            <Link
                                href={backHref}
                                className="mb-4 inline-flex text-sm font-semibold text-blue-700 hover:text-blue-800"
                            >
                                Back to packages
                            </Link>
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-4 py-2 text-xs font-semibold tracking-[0.22em] text-blue-700 uppercase shadow-sm">
                                <LockKeyhole className="h-4 w-4" />
                                Secure Stripe checkout
                            </div>
                            <h1 className="text-4xl font-black tracking-tight text-slate-950 md:text-5xl">
                                Complete your {plan.name} subscription.
                            </h1>
                            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                                Review your package, enter billing details, and
                                complete your card payment securely.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-blue-100 bg-white/90 px-5 py-4 shadow-sm">
                            <div className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase">
                                Selected package
                            </div>
                            <div className="mt-2 text-xl font-bold text-slate-950">
                                {plan.name}
                            </div>
                            <div className="text-sm text-slate-500">
                                {selectedProvinceName}
                            </div>
                        </div>
                    </div>

                    {!stripeConfigured && (
                        <div className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="mt-0.5 h-5 w-5 text-amber-600" />
                                <div>
                                    <p className="font-semibold text-amber-900">
                                        Stripe checkout is not configured
                                    </p>
                                    <p className="mt-1 text-sm text-amber-800">
                                        Add Stripe API keys or a Stripe payment
                                        link env value before taking payments.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <form
                        className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]"
                        onSubmit={handleSubmit}
                    >
                        <div className="space-y-6">
                            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.45)] sm:p-8">
                                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <h2 className="text-2xl font-bold text-slate-950">
                                            {plan.name}
                                        </h2>
                                        <p className="mt-2 text-slate-600">
                                            {plan.subtitle}
                                        </p>
                                    </div>
                                    <div className="sm:text-right">
                                        <div className="text-4xl font-black text-slate-950">
                                            ${plan.price}
                                        </div>
                                        {plan.oldPrice && (
                                            <div className="text-lg font-semibold text-slate-400 line-through">
                                                ${plan.oldPrice}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-6 flex flex-wrap gap-3">
                                    {plan.badge && (
                                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold tracking-[0.14em] text-amber-900 uppercase">
                                            {plan.badge}
                                        </span>
                                    )}
                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold tracking-[0.14em] text-blue-800 uppercase">
                                        {plan.access_label}
                                    </span>
                                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold tracking-[0.14em] text-slate-700 uppercase">
                                        {selectedProvinceName}
                                    </span>
                                    {plan.save && (
                                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold tracking-[0.14em] text-emerald-800 uppercase">
                                            Save ${plan.save}
                                        </span>
                                    )}
                                </div>

                                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                                    {plan.features.map((feature) => (
                                        <div
                                            key={feature}
                                            className="flex items-start gap-3"
                                        >
                                            <Check className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-500" />
                                            <span className="text-sm leading-6 text-slate-700">
                                                {feature}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-8 grid gap-4 md:grid-cols-3">
                                    {benefits.map((benefit) => (
                                        <div
                                            key={benefit.title}
                                            className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                                        >
                                            <benefit.icon className="mb-3 h-6 w-6 text-blue-600" />
                                            <h3 className="text-sm font-bold text-slate-950">
                                                {benefit.title}
                                            </h3>
                                            <p className="mt-2 text-xs leading-5 text-slate-600">
                                                {benefit.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.35)] sm:p-8">
                                <div className="mb-6">
                                    <h2 className="text-2xl font-bold text-slate-950">
                                        Billing details
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-slate-600">
                                        These details are saved with your
                                        pending order before the card payment is
                                        confirmed.
                                    </p>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Field
                                        label="Email address"
                                        value={form.data.contact_email}
                                        error={form.errors.contact_email}
                                        onChange={(value) =>
                                            form.setData('contact_email', value)
                                        }
                                        type="email"
                                    />
                                    <Field
                                        label="Phone number"
                                        value={form.data.contact_phone}
                                        error={form.errors.contact_phone}
                                        onChange={(value) =>
                                            form.setData('contact_phone', value)
                                        }
                                        placeholder="Optional"
                                    />
                                    <Field
                                        label="Full name"
                                        value={form.data.billing_full_name}
                                        error={form.errors.billing_full_name}
                                        onChange={(value) =>
                                            form.setData(
                                                'billing_full_name',
                                                value,
                                            )
                                        }
                                    />
                                    <Field
                                        label="Address line 1"
                                        value={form.data.billing_address_line_1}
                                        error={
                                            form.errors.billing_address_line_1
                                        }
                                        onChange={(value) =>
                                            form.setData(
                                                'billing_address_line_1',
                                                value,
                                            )
                                        }
                                    />
                                    <Field
                                        label="Address line 2"
                                        value={form.data.billing_address_line_2}
                                        error={
                                            form.errors.billing_address_line_2
                                        }
                                        onChange={(value) =>
                                            form.setData(
                                                'billing_address_line_2',
                                                value,
                                            )
                                        }
                                        placeholder="Apartment, suite, etc."
                                    />
                                    <Field
                                        label="City"
                                        value={form.data.billing_city}
                                        error={form.errors.billing_city}
                                        onChange={(value) =>
                                            form.setData('billing_city', value)
                                        }
                                    />
                                    <Field
                                        label="Province / Region"
                                        value={form.data.billing_region}
                                        error={form.errors.billing_region}
                                        onChange={(value) =>
                                            form.setData(
                                                'billing_region',
                                                value,
                                            )
                                        }
                                    />
                                    <Field
                                        label="Postal code"
                                        value={form.data.billing_postal_code}
                                        error={form.errors.billing_postal_code}
                                        onChange={(value) =>
                                            form.setData(
                                                'billing_postal_code',
                                                value,
                                            )
                                        }
                                        placeholder="Optional"
                                    />
                                </div>
                            </section>
                        </div>

                        <aside className="lg:sticky lg:top-6 lg:self-start">
                            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.45)]">
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                                        <CreditCard className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-950">
                                            Order summary
                                        </h2>
                                        <p className="text-sm text-slate-500">
                                            Stripe payment
                                        </p>
                                    </div>
                                </div>

                                <div className="mb-5 rounded-2xl border border-blue-200 bg-blue-50 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex gap-3">
                                            <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
                                                <CreditCard className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-950">
                                                    Credit or debit card
                                                </div>
                                                <p className="mt-1 text-sm leading-5 text-slate-600">
                                                    Pay by card through{' '}
                                                    {stripePaymentLabel}.
                                                </p>
                                            </div>
                                        </div>
                                        <span className="rounded-full bg-blue-600 px-2.5 py-1 text-[10px] font-bold tracking-[0.16em] text-white uppercase">
                                            Selected
                                        </span>
                                    </div>

                                    {isInlineCard && (
                                        <div className="mt-4">
                                            <label className="mb-2 block text-sm font-semibold text-slate-800">
                                                Card information
                                            </label>
                                            <div
                                                ref={cardMountRef}
                                                className="min-h-12 rounded-xl border border-blue-200 bg-white px-3 py-3 shadow-sm"
                                            />
                                            {!stripeReady && (
                                                <p className="mt-2 text-xs font-medium text-blue-900">
                                                    Loading secure card
                                                    fields...
                                                </p>
                                            )}
                                            {cardError && (
                                                <p className="mt-2 text-sm font-medium text-red-600">
                                                    {cardError}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-4 border-b border-slate-200 pb-5">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <p className="font-semibold text-slate-950">
                                                {plan.name}
                                            </p>
                                            <p className="mt-1 text-sm text-slate-500">
                                                {selectedProvinceName} Driver
                                                Test
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold text-slate-950">
                                                {subtotalLabel}
                                            </div>
                                            {plan.oldPrice && (
                                                <div className="text-sm text-slate-400 line-through">
                                                    ${plan.oldPrice}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                                        Card details, receipts, and payment
                                        confirmation are handled securely by
                                        Stripe.
                                    </div>
                                </div>

                                <div className="space-y-3 py-5 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">
                                            Package subtotal
                                        </span>
                                        <span className="font-semibold text-slate-950">
                                            {subtotalLabel}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">
                                            Tax ({province.taxLabel}{' '}
                                            {taxRateLabel}%)
                                        </span>
                                        <span className="font-semibold text-slate-950">
                                            {taxAmountLabel}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-lg font-black">
                                        <span>Total before Stripe</span>
                                        <span className="text-blue-700">
                                            {orderTotalLabel}
                                        </span>
                                    </div>
                                </div>

                                <label className="flex items-start gap-3 rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={form.data.agree_to_terms}
                                        onChange={(event) =>
                                            form.setData(
                                                'agree_to_terms',
                                                event.target.checked,
                                            )
                                        }
                                        className="mt-0.5"
                                    />
                                    <span>
                                        I confirm my billing details are correct
                                        and agree to the{' '}
                                        <Link
                                            href="/refund"
                                            className="font-semibold text-blue-700 hover:text-blue-800"
                                        >
                                            no-refund policy
                                        </Link>
                                        .
                                    </span>
                                </label>
                                {form.errors.agree_to_terms && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {form.errors.agree_to_terms}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={
                                        isProcessing ||
                                        !stripeConfigured ||
                                        (isInlineCard &&
                                            (!stripeReady || !cardComplete))
                                    }
                                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                                >
                                    <Shield className="h-5 w-5" />
                                    {isProcessing
                                        ? 'Processing card...'
                                        : isInlineCard
                                          ? `Pay ${orderTotalLabel} by card`
                                          : `Continue to card checkout`}
                                </button>

                                {checkoutError && (
                                    <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                                        {checkoutError}
                                    </p>
                                )}

                                <p className="mt-4 text-center text-xs leading-5 text-slate-500">
                                    Your premium access activates after
                                    successful payment confirmation.
                                </p>
                            </div>
                        </aside>
                    </form>
                </div>
            </section>
        </LandingLayout>
    );
};

function Field({
    label,
    value,
    onChange,
    error,
    type = 'text',
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    type?: string;
    placeholder?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
                {label}
            </label>
            <input
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 transition outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
    );
}

export default SubscribeCheckoutPage;
