import { Head, useForm, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: string;
    is_subscribed: boolean;
    subscription_tier: string | null;
    billing_period: string | null;
    subscription_ends_at: string | null;
};

export default function Management({ users }: { users: UserRow[] }) {
    const createForm = useForm({
        name: '',
        email: '',
        password: '',
        role: 'student',
    });

    const tierLabel: Record<string, string> = {
        express: 'Express (7-Day)',
        '30_days': '30 Days',
        lifetime: 'Lifetime',
    };

    return (
        <div className="space-y-8">
            <Head title="User management" />
            <div>
                <h1 className="text-2xl font-bold">User management</h1>
                <p className="text-muted-foreground text-sm">Create accounts and manage subscriptions.</p>
            </div>

            <section className="rounded-lg border bg-white p-6 shadow-sm dark:bg-gray-900">
                <h2 className="mb-4 text-lg font-semibold">Add user</h2>
                <form
                    className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        createForm.post('/admin/users', {
                            preserveScroll: true,
                            onSuccess: () => createForm.reset('password'),
                        });
                    }}
                >
                    <div>
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={createForm.data.email}
                            onChange={(e) => createForm.setData('email', e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            value={createForm.data.password}
                            onChange={(e) => createForm.setData('password', e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <Label>Role</Label>
                        <Select
                            value={createForm.data.role}
                            onValueChange={(v) => createForm.setData('role', v)}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="student">Student</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="md:col-span-4">
                        <Button type="submit" disabled={createForm.processing}>
                            Create user
                        </Button>
                    </div>
                </form>
            </section>

            <section className="overflow-x-auto rounded-lg border bg-white shadow-sm dark:bg-gray-900">
                <table className="w-full text-left text-sm">
                    <thead className="border-b bg-gray-50 dark:bg-gray-800">
                        <tr>
                            <th className="px-4 py-3">User</th>
                            <th className="px-4 py-3">Premium</th>
                            <th className="px-4 py-3">Tier</th>
                            <th className="px-4 py-3">Billing</th>
                            <th className="px-4 py-3">Ends</th>
                            <th className="px-4 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u.id} className="border-b">
                                <td className="px-4 py-3">
                                    <div className="font-medium">{u.name}</div>
                                    <div className="text-muted-foreground text-xs">{u.email}</div>
                                </td>
                                <td className="px-4 py-3">{u.is_subscribed ? 'Yes' : 'No'}</td>
                                <td className="px-4 py-3">
                                    {u.subscription_tier ? tierLabel[u.subscription_tier] ?? u.subscription_tier : '—'}
                                </td>
                                <td className="px-4 py-3">{u.billing_period ?? '—'}</td>
                                <td className="px-4 py-3">
                                    {u.subscription_ends_at
                                        ? new Date(u.subscription_ends_at).toLocaleDateString()
                                        : '—'}
                                </td>
                                <td className="space-x-2 px-4 py-3">
                                    <SubscriptionEditor user={u} />
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => {
                                            if (confirm('Delete this user?')) {
                                                router.delete(`/admin/users/${u.id}`);
                                            }
                                        }}
                                    >
                                        Delete
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </div>
    );
}

function SubscriptionEditor({ user }: { user: UserRow }) {
    const form = useForm({
        is_subscribed: user.is_subscribed,
        subscription_tier: user.subscription_tier ?? '',
        billing_period: user.billing_period ?? '',
        subscription_ends_at: user.subscription_ends_at
            ? user.subscription_ends_at.slice(0, 16)
            : '',
    });

    return (
        <form
            className="inline-flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
                e.preventDefault();
                form
                    .transform((d) => ({
                        is_subscribed: d.is_subscribed,
                        subscription_tier: d.subscription_tier || null,
                        billing_period: d.billing_period || null,
                        subscription_ends_at: d.subscription_ends_at
                            ? new Date(d.subscription_ends_at).toISOString()
                            : null,
                    }))
                    .patch(`/admin/users/${user.id}/subscription`, {
                        preserveScroll: true,
                    });
            }}
        >
            <label className="flex items-center gap-1 text-xs">
                <input
                    type="checkbox"
                    checked={form.data.is_subscribed}
                    onChange={(e) => form.setData('is_subscribed', e.target.checked)}
                />
                Sub
            </label>
            <Select
                value={form.data.subscription_tier || 'none'}
                onValueChange={(v) => form.setData('subscription_tier', v === 'none' ? '' : v)}
            >
                <SelectTrigger className="h-8 w-[140px]">
                    <SelectValue placeholder="Tier" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="none">—</SelectItem>
                    <SelectItem value="express">Express</SelectItem>
                    <SelectItem value="30_days">30 Days</SelectItem>
                    <SelectItem value="lifetime">Lifetime</SelectItem>
                </SelectContent>
            </Select>
            <Select
                value={form.data.billing_period || 'none'}
                onValueChange={(v) => form.setData('billing_period', v === 'none' ? '' : v)}
            >
                <SelectTrigger className="h-8 w-[120px]">
                    <SelectValue placeholder="Period" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="none">—</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
            </Select>
            <Input
                type="datetime-local"
                className="h-8 w-[180px]"
                value={form.data.subscription_ends_at}
                onChange={(e) => form.setData('subscription_ends_at', e.target.value)}
            />
            <Button type="submit" size="sm" disabled={form.processing}>
                Save
            </Button>
        </form>
    );
}
