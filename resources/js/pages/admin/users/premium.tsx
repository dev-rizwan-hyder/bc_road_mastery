import { Head, router } from '@inertiajs/react';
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
    subscription_tier: string | null;
    billing_period: string | null;
    subscription_ends_at: string | null;
};

const tierLabel: Record<string, string> = {
    express: 'Express',
    '30_days': '30 Days',
    lifetime: 'Lifetime',
};

export default function PremiumUsers({
    users,
    filterPeriod,
}: {
    users: UserRow[];
    filterPeriod: string;
}) {
    return (
        <div className="space-y-6">
            <Head title="Premium users" />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Premium users</h1>
                    <p className="text-muted-foreground text-sm">
                        Filter by billing period (weekly / monthly / yearly).
                    </p>
                </div>
                <Select
                    value={filterPeriod}
                    onValueChange={(v) =>
                        router.get('/admin/users/premium', { period: v }, { preserveState: true })
                    }
                >
                    <SelectTrigger className="w-[200px]">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="overflow-x-auto rounded-lg border bg-white shadow-sm dark:bg-gray-900">
                <table className="w-full text-left text-sm">
                    <thead className="border-b bg-gray-50 dark:bg-gray-800">
                        <tr>
                            <th className="px-4 py-3">Name</th>
                            <th className="px-4 py-3">Email</th>
                            <th className="px-4 py-3">Tier</th>
                            <th className="px-4 py-3">Billing</th>
                            <th className="px-4 py-3">Ends</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u.id} className="border-b">
                                <td className="px-4 py-3 font-medium">{u.name}</td>
                                <td className="px-4 py-3">{u.email}</td>
                                <td className="px-4 py-3">
                                    {u.subscription_tier ? tierLabel[u.subscription_tier] ?? u.subscription_tier : '—'}
                                </td>
                                <td className="px-4 py-3">{u.billing_period ?? '—'}</td>
                                <td className="px-4 py-3">
                                    {u.subscription_ends_at
                                        ? new Date(u.subscription_ends_at).toLocaleString()
                                        : '—'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {users.length === 0 && (
                    <p className="text-muted-foreground p-6 text-center text-sm">No premium users match this filter.</p>
                )}
            </div>
        </div>
    );
}
