import { Head, router, useForm } from '@inertiajs/react';
import {
    Check,
    Edit3,
    PackagePlus,
    Plus,
    Save,
    Trash2,
} from 'lucide-react';
import React, { FormEvent, useState } from 'react';
import AdminLayout from '@/layouts/admin-layout';
import type { PremiumPlan } from '@/data/premium-plans';

type AdminPlan = PremiumPlan & {
    id: number;
    old_amount: number | null;
    billing_label: string | null;
    accent_class: string | null;
};

type PlanFormData = {
    handle: string;
    name: string;
    subtitle: string;
    amount: string;
    old_amount: string;
    badge: string;
    billing_period: string;
    billing_label: string;
    subscription_tier: string;
    duration_days: string;
    access_label: string;
    features: string;
    accent_class: string;
    is_featured: boolean;
    is_active: boolean;
    sort_order: string;
    stripe_payment_link_url: string;
};

const blankForm: PlanFormData = {
    handle: '',
    name: '',
    subtitle: '',
    amount: '',
    old_amount: '',
    badge: '',
    billing_period: 'monthly',
    billing_label: 'CAD / month',
    subscription_tier: 'all_access',
    duration_days: '30',
    access_label: '30 days of premium access',
    features: [
        'No refunds after purchase',
        'All premium province quizzes',
        'Unlimited exam simulators',
        'Personalized study plan',
    ].join('\n'),
    accent_class: 'from-blue-600 via-indigo-600 to-indigo-700',
    is_featured: false,
    is_active: true,
    sort_order: '50',
    stripe_payment_link_url: '',
};

const accentOptions = [
    'from-sky-500 via-blue-600 to-blue-700',
    'from-blue-600 via-indigo-600 to-indigo-700',
    'from-cyan-500 via-sky-600 to-blue-700',
    'from-emerald-500 via-teal-600 to-cyan-700',
    'from-rose-500 via-pink-600 to-purple-700',
    'from-amber-500 via-orange-600 to-red-700',
];

const billingOptions = [
    { value: '', label: 'One-time' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' },
];

export default function PackagesAdmin({ plans }: { plans: AdminPlan[] }) {
    const [editingPlan, setEditingPlan] = useState<AdminPlan | null>(null);
    const form = useForm<PlanFormData>({ ...blankForm });

    const startCreate = () => {
        setEditingPlan(null);
        form.clearErrors();
        form.setData({ ...blankForm });
    };

    const startEdit = (plan: AdminPlan) => {
        setEditingPlan(plan);
        form.clearErrors();
        form.setData({
            handle: plan.handle ?? plan.planSlug,
            name: plan.name,
            subtitle: plan.subtitle ?? '',
            amount: String(plan.amount ?? plan.price),
            old_amount: plan.old_amount ? String(plan.old_amount) : '',
            badge: plan.badge ?? '',
            billing_period: plan.billing_period ?? '',
            billing_label: plan.billing_label ?? plan.billingLabel ?? '',
            subscription_tier: plan.subscription_tier ?? 'all_access',
            duration_days: plan.duration_days ? String(plan.duration_days) : '',
            access_label: plan.access_label ?? 'Premium access',
            features: plan.features.join('\n'),
            accent_class:
                plan.accent_class ??
                plan.accentClass ??
                'from-blue-600 via-indigo-600 to-indigo-700',
            is_featured: Boolean(plan.is_featured ?? plan.featured),
            is_active: plan.is_active !== false,
            sort_order: String(plan.sort_order ?? 50),
            stripe_payment_link_url: plan.stripe_payment_link_url ?? '',
        });
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (editingPlan) {
            form.patch(`/admin/packages/${editingPlan.id}`, {
                preserveScroll: true,
                onSuccess: startCreate,
            });

            return;
        }

        form.post('/admin/packages', {
            preserveScroll: true,
            onSuccess: startCreate,
        });
    };

    const destroyPlan = (plan: AdminPlan) => {
        if (!confirm(`Delete ${plan.name}? This removes it from the website.`)) {
            return;
        }

        router.delete(`/admin/packages/${plan.id}`, {
            preserveScroll: true,
        });
    };

    const previewFeatures = form.data.features
        .split(/\r\n|\r|\n/)
        .map((feature) => feature.trim())
        .filter(Boolean);

    return (
        <AdminLayout title="Packages">
            <Head title="Packages - Admin" />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold tracking-[0.18em] text-blue-700 uppercase">
                            Premium packages
                        </p>
                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-950">
                            Website package manager
                        </h1>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">
                            Packages saved here show on the homepage, packages
                            page, province pages, and checkout.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={startCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                        <Plus className="h-4 w-4" />
                        Add package
                    </button>
                </div>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_28rem]">
                    <section className="rounded-lg border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-200 px-5 py-4">
                            <h2 className="font-semibold text-gray-950">
                                Current packages
                            </h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-sm">
                                <thead className="bg-gray-50 text-left text-xs font-semibold tracking-wide text-gray-500 uppercase">
                                    <tr>
                                        <th className="px-5 py-3">Package</th>
                                        <th className="px-5 py-3">Price</th>
                                        <th className="px-5 py-3">Duration</th>
                                        <th className="px-5 py-3">Status</th>
                                        <th className="px-5 py-3 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {plans.map((plan) => (
                                        <tr
                                            key={plan.id}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="font-semibold text-gray-950">
                                                    {plan.name}
                                                </div>
                                                <div className="mt-1 text-xs text-gray-500">
                                                    {plan.handle ??
                                                        plan.planSlug}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="font-semibold text-gray-950">
                                                    ${plan.price}
                                                </div>
                                                {plan.oldPrice && (
                                                    <div className="text-xs text-gray-400 line-through">
                                                        ${plan.oldPrice}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-5 py-4 text-gray-600">
                                                {plan.duration_days
                                                    ? `${plan.duration_days} days`
                                                    : 'Lifetime'}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex flex-wrap gap-2">
                                                    <span
                                                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                            plan.is_active !==
                                                            false
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : 'bg-gray-100 text-gray-600'
                                                        }`}
                                                    >
                                                        {plan.is_active !==
                                                        false
                                                            ? 'Active'
                                                            : 'Hidden'}
                                                    </span>
                                                    {plan.featured && (
                                                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                                            Featured
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            startEdit(plan)
                                                        }
                                                        className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                                                    >
                                                        <Edit3 className="h-3.5 w-3.5" />
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            destroyPlan(plan)
                                                        }
                                                        className="inline-flex items-center gap-1 rounded-md border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <aside className="space-y-6">
                        <form
                            onSubmit={submit}
                            className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
                        >
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                    <PackagePlus className="h-5 w-5" />
                                </div>
                                <div>
                                    <h2 className="font-semibold text-gray-950">
                                        {editingPlan
                                            ? 'Edit package'
                                            : 'Add package'}
                                    </h2>
                                    <p className="text-xs text-gray-500">
                                        Tax is calculated from province during
                                        checkout.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <Field
                                    label="Handle"
                                    value={form.data.handle}
                                    error={form.errors.handle}
                                    placeholder="30-day-all-access"
                                    onChange={(value) =>
                                        form.setData('handle', value)
                                    }
                                />
                                <Field
                                    label="Name"
                                    value={form.data.name}
                                    error={form.errors.name}
                                    onChange={(value) =>
                                        form.setData('name', value)
                                    }
                                />
                                <Field
                                    label="Subtitle"
                                    value={form.data.subtitle}
                                    error={form.errors.subtitle}
                                    onChange={(value) =>
                                        form.setData('subtitle', value)
                                    }
                                />

                                <div className="grid grid-cols-2 gap-3">
                                    <Field
                                        label="Price"
                                        value={form.data.amount}
                                        error={form.errors.amount}
                                        type="number"
                                        step="0.01"
                                        onChange={(value) =>
                                            form.setData('amount', value)
                                        }
                                    />
                                    <Field
                                        label="Old price"
                                        value={form.data.old_amount}
                                        error={form.errors.old_amount}
                                        type="number"
                                        step="0.01"
                                        placeholder="Optional"
                                        onChange={(value) =>
                                            form.setData('old_amount', value)
                                        }
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <SelectField
                                        label="Billing"
                                        value={form.data.billing_period}
                                        error={form.errors.billing_period}
                                        options={billingOptions}
                                        onChange={(value) =>
                                            form.setData(
                                                'billing_period',
                                                value,
                                            )
                                        }
                                    />
                                    <Field
                                        label="Days"
                                        value={form.data.duration_days}
                                        error={form.errors.duration_days}
                                        type="number"
                                        placeholder="Blank lifetime"
                                        onChange={(value) =>
                                            form.setData(
                                                'duration_days',
                                                value,
                                            )
                                        }
                                    />
                                </div>

                                <Field
                                    label="Billing label"
                                    value={form.data.billing_label}
                                    error={form.errors.billing_label}
                                    placeholder="CAD / month"
                                    onChange={(value) =>
                                        form.setData('billing_label', value)
                                    }
                                />
                                <Field
                                    label="Access label"
                                    value={form.data.access_label}
                                    error={form.errors.access_label}
                                    onChange={(value) =>
                                        form.setData('access_label', value)
                                    }
                                />
                                <Field
                                    label="Tier"
                                    value={form.data.subscription_tier}
                                    error={form.errors.subscription_tier}
                                    onChange={(value) =>
                                        form.setData(
                                            'subscription_tier',
                                            value,
                                        )
                                    }
                                />
                                <Field
                                    label="Badge"
                                    value={form.data.badge}
                                    error={form.errors.badge}
                                    placeholder="Optional"
                                    onChange={(value) =>
                                        form.setData('badge', value)
                                    }
                                />

                                <SelectField
                                    label="Card accent"
                                    value={form.data.accent_class}
                                    error={form.errors.accent_class}
                                    options={accentOptions.map((accent) => ({
                                        value: accent,
                                        label: accent,
                                    }))}
                                    onChange={(value) =>
                                        form.setData('accent_class', value)
                                    }
                                />

                                <label className="block">
                                    <span className="text-sm font-medium text-gray-700">
                                        Features
                                    </span>
                                    <textarea
                                        value={form.data.features}
                                        onChange={(event) =>
                                            form.setData(
                                                'features',
                                                event.target.value,
                                            )
                                        }
                                        rows={7}
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                    {form.errors.features && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {form.errors.features}
                                        </p>
                                    )}
                                </label>

                                <Field
                                    label="Stripe payment link"
                                    value={form.data.stripe_payment_link_url}
                                    error={
                                        form.errors.stripe_payment_link_url
                                    }
                                    placeholder="Optional"
                                    onChange={(value) =>
                                        form.setData(
                                            'stripe_payment_link_url',
                                            value,
                                        )
                                    }
                                />

                                <div className="grid grid-cols-2 gap-3">
                                    <Field
                                        label="Sort order"
                                        value={form.data.sort_order}
                                        error={form.errors.sort_order}
                                        type="number"
                                        onChange={(value) =>
                                            form.setData('sort_order', value)
                                        }
                                    />
                                    <div className="space-y-3 pt-6">
                                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                            <input
                                                type="checkbox"
                                                checked={form.data.is_active}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'is_active',
                                                        event.target.checked,
                                                    )
                                                }
                                            />
                                            Active
                                        </label>
                                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                            <input
                                                type="checkbox"
                                                checked={form.data.is_featured}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'is_featured',
                                                        event.target.checked,
                                                    )
                                                }
                                            />
                                            Featured
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 flex gap-3">
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                                >
                                    <Save className="h-4 w-4" />
                                    {editingPlan ? 'Save changes' : 'Add package'}
                                </button>
                                {editingPlan && (
                                    <button
                                        type="button"
                                        onClick={startCreate}
                                        className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>

                        <div className="overflow-hidden rounded-lg border border-gray-200 bg-slate-950 text-white shadow-sm">
                            <div
                                className={`bg-gradient-to-br ${form.data.accent_class} p-5`}
                            >
                                <div className="text-[11px] font-bold tracking-[0.24em] text-white/80 uppercase">
                                    Premium access
                                </div>
                                <h3 className="mt-3 text-2xl font-black">
                                    {form.data.name || 'Package name'}
                                </h3>
                                <p className="mt-2 text-sm text-white/80">
                                    {form.data.subtitle ||
                                        'Package subtitle appears here'}
                                </p>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {form.data.billing_label && (
                                        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase">
                                            {form.data.billing_label}
                                        </span>
                                    )}
                                    {form.data.badge && (
                                        <span className="rounded-full bg-amber-300 px-3 py-1 text-xs font-bold text-amber-950 uppercase">
                                            {form.data.badge}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="p-5">
                                <div className="flex items-end gap-2 border-b border-slate-800 pb-4">
                                    <span className="text-3xl font-black">
                                        ${form.data.amount || '0'}
                                    </span>
                                    {form.data.old_amount && (
                                        <span className="pb-1 text-slate-400 line-through">
                                            ${form.data.old_amount}
                                        </span>
                                    )}
                                </div>
                                <div className="mt-4 space-y-3">
                                    {previewFeatures.map((feature) => (
                                        <div
                                            key={feature}
                                            className="flex gap-3 text-sm text-slate-300"
                                        >
                                            <Check className="h-5 w-5 flex-shrink-0 text-sky-400" />
                                            <span>{feature}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </AdminLayout>
    );
}

function Field({
    label,
    value,
    onChange,
    error,
    type = 'text',
    placeholder,
    step,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    type?: string;
    placeholder?: string;
    step?: string;
}) {
    return (
        <label className="block">
            <span className="text-sm font-medium text-gray-700">{label}</span>
            <input
                type={type}
                step={step}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </label>
    );
}

function SelectField({
    label,
    value,
    onChange,
    error,
    options,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    options: Array<{ value: string; label: string }>;
}) {
    return (
        <label className="block">
            <span className="text-sm font-medium text-gray-700">{label}</span>
            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </label>
    );
}
