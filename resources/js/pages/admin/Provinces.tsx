import { Head, router, useForm } from '@inertiajs/react';
import { Edit3, MapPin, Plus, Save, Trash2 } from 'lucide-react';
import React, { FormEvent, useState } from 'react';
import AdminLayout from '@/layouts/admin-layout';

type Province = {
    id: number;
    name: string;
    code: string;
    slug: string | null;
    tax_rate: string | number | null;
    tax_label: string | null;
};

type ProvinceForm = {
    name: string;
    code: string;
    slug: string;
    tax_rate: string;
    tax_label: string;
};

const blankForm: ProvinceForm = {
    name: '',
    code: '',
    slug: '',
    tax_rate: '0',
    tax_label: 'Tax',
};

export default function Provinces({ provinces }: { provinces: Province[] }) {
    const [editingProvince, setEditingProvince] = useState<Province | null>(
        null,
    );
    const form = useForm<ProvinceForm>({ ...blankForm });

    const startCreate = () => {
        setEditingProvince(null);
        form.clearErrors();
        form.setData({ ...blankForm });
    };

    const startEdit = (province: Province) => {
        setEditingProvince(province);
        form.clearErrors();
        form.setData({
            name: province.name,
            code: province.code ?? '',
            slug: province.slug ?? '',
            tax_rate:
                province.tax_rate !== null && province.tax_rate !== undefined
                    ? String(province.tax_rate)
                    : '0',
            tax_label: province.tax_label ?? 'Tax',
        });
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (editingProvince) {
            form.patch(`/admin/provinces/${editingProvince.id}`, {
                preserveScroll: true,
                onSuccess: startCreate,
            });

            return;
        }

        form.post('/admin/provinces', {
            preserveScroll: true,
            onSuccess: startCreate,
        });
    };

    const destroyProvince = (province: Province) => {
        if (
            !confirm(
                `Delete ${province.name}? This may affect courses and checkout choices.`,
            )
        ) {
            return;
        }

        router.delete(`/admin/provinces/${province.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Provinces">
            <Head title="Provinces - Admin" />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold tracking-[0.18em] text-blue-700 uppercase">
                            Province settings
                        </p>
                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-950">
                            Provinces and checkout tax
                        </h1>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">
                            Tax entered here is used for every package when the
                            student selects that province at checkout.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={startCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                        <Plus className="h-4 w-4" />
                        Add province
                    </button>
                </div>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
                    <section className="rounded-lg border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-200 px-5 py-4">
                            <h2 className="font-semibold text-gray-950">
                                Province tax rates
                            </h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[720px] text-sm">
                                <thead className="bg-gray-50 text-left text-xs font-semibold tracking-wide text-gray-500 uppercase">
                                    <tr>
                                        <th className="px-5 py-3">Province</th>
                                        <th className="px-5 py-3">Code</th>
                                        <th className="px-5 py-3">Tax</th>
                                        <th className="px-5 py-3">Slug</th>
                                        <th className="px-5 py-3 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {provinces.map((province) => (
                                        <tr
                                            key={province.id}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                                        <MapPin className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-gray-950">
                                                            {province.name}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            ID {province.id}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 font-medium text-gray-700">
                                                {province.code}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                                    {province.tax_label ??
                                                        'Tax'}{' '}
                                                    {Number(
                                                        province.tax_rate ?? 0,
                                                    )
                                                        .toFixed(3)
                                                        .replace(
                                                            /\.?0+$/,
                                                            '',
                                                        )}
                                                    %
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-gray-500">
                                                {province.slug}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            startEdit(province)
                                                        }
                                                        className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                                                    >
                                                        <Edit3 className="h-3.5 w-3.5" />
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            destroyProvince(
                                                                province,
                                                            )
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

                    <form
                        onSubmit={submit}
                        className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
                    >
                        <div className="mb-5">
                            <h2 className="font-semibold text-gray-950">
                                {editingProvince
                                    ? 'Edit province tax'
                                    : 'Add province'}
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                Tax rate is a percentage. Use 13 for 13% HST.
                            </p>
                        </div>

                        <div className="space-y-4">
                            <Field
                                label="Province name"
                                value={form.data.name}
                                error={form.errors.name}
                                onChange={(value) =>
                                    form.setData('name', value)
                                }
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <Field
                                    label="Code"
                                    value={form.data.code}
                                    error={form.errors.code}
                                    placeholder="ON"
                                    onChange={(value) =>
                                        form.setData(
                                            'code',
                                            value.toUpperCase(),
                                        )
                                    }
                                />
                                <Field
                                    label="Slug"
                                    value={form.data.slug}
                                    error={form.errors.slug}
                                    placeholder="ontario"
                                    onChange={(value) =>
                                        form.setData('slug', value)
                                    }
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <Field
                                    label="Tax label"
                                    value={form.data.tax_label}
                                    error={form.errors.tax_label}
                                    placeholder="HST"
                                    onChange={(value) =>
                                        form.setData('tax_label', value)
                                    }
                                />
                                <Field
                                    label="Tax rate"
                                    value={form.data.tax_rate}
                                    error={form.errors.tax_rate}
                                    type="number"
                                    step="0.001"
                                    placeholder="13"
                                    onChange={(value) =>
                                        form.setData('tax_rate', value)
                                    }
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                            >
                                <Save className="h-4 w-4" />
                                {editingProvince ? 'Save tax' : 'Add province'}
                            </button>
                            {editingProvince && (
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
    step,
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    type?: string;
    step?: string;
    placeholder?: string;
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
