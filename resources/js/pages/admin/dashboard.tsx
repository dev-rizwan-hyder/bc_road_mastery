import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    CircleDollarSign,
    CreditCard,
    MapPinned,
    ShieldCheck,
    Sparkles,
    Users,
    Crown,
    Layers,
    BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type DashboardStats = {
    totalUsers: number;
    activeSubscriptions: number;
    totalRevenue: number;
    currentMonthRevenue: number;
    monthlyGrowth: number | null;
    provinceCount: number;
    courseCount: number;
    quizCount: number;
    questionCount: number;
};

type SubscriptionStat = {
    key: string;
    label: string;
    count: number;
};

type RevenuePoint = {
    label: string;
    shortLabel: string;
    total: number;
};

type ProvinceRow = {
    id: number;
    name: string;
    code: string;
    courses: number;
    quizzes: number;
    questions: number;
    sales: number;
    revenue: number;
};

type RecentUser = {
    id: number;
    name: string;
    email: string;
    created_at: string | null;
    subscription_tier: string | null;
    is_subscribed: boolean;
};

type RecentPayment = {
    id: number;
    province: string;
    amount: number;
    plan_name: string | null;
    billing_period: string | null;
    contact_email: string | null;
    created_at: string | null;
};

const tierTone: Record<string, string> = {
    express: 'bg-sky-100 text-sky-700',
    '30_days': 'bg-amber-100 text-amber-700',
    lifetime: 'bg-emerald-100 text-emerald-700',
};

const tierLabel: Record<string, string> = {
    express: '7-Day Express',
    '30_days': '30-Day Access',
    lifetime: 'Lifetime Unlimited',
};

const featureArchitecture = [
    {
        title: 'User Management',
        description: 'Manage free and premium users, reset passwords, and remove accounts.',
        components: ['Datatable with filters', 'Resend Password action'],
        icon: Users,
        color: 'bg-indigo-50 text-indigo-600',
    },
    {
        title: 'Premium Tiers',
        description: 'Track 7-day Express, 30-day Access, and Lifetime Unlimited subscriptions.',
        components: ['Status badges', 'Subscription tracking'],
        icon: Crown,
        color: 'bg-amber-50 text-amber-600',
    },
    {
        title: 'Course Hierarchy',
        description: 'Hierarchical management from Provinces to Categories to Quizzes and Questions.',
        components: ['Nested Tree View', 'Breadcrumb navigation'],
        icon: Layers,
        color: 'bg-emerald-50 text-emerald-600',
    },
    {
        title: 'Revenue Dashboard',
        description: 'Financial reporting filtered by province and subscription type.',
        components: ['Area growth charts', 'Province performance views'],
        icon: BarChart3,
        color: 'bg-blue-50 text-blue-600',
    },
    {
        title: 'Admin Roles',
        description: 'Add and manage admins with role-based access control patterns.',
        components: ['RBAC UI', 'Permission toggles'],
        icon: ShieldCheck,
        color: 'bg-rose-50 text-rose-600',
    },
];

export default function AdminDashboard({
    stats,
    subscriptionBreakdown,
    revenueTimeline,
    provinceBreakdown,
    recentUsers,
    recentPayments,
}: {
    stats: DashboardStats;
    subscriptionBreakdown: SubscriptionStat[];
    revenueTimeline: RevenuePoint[];
    provinceBreakdown: ProvinceRow[];
    recentUsers: RecentUser[];
    recentPayments: RecentPayment[];
}) {
    const highestRevenue = Math.max(...revenueTimeline.map((point) => point.total), 1);
    const totalTimelineRevenue = revenueTimeline.reduce((sum, point) => sum + point.total, 0);
    const avgTimelineRevenue =
        revenueTimeline.length > 0 ? totalTimelineRevenue / revenueTimeline.length : 0;
    const chartPoints = revenueTimeline
        .map((point, index) => {
            const x = revenueTimeline.length === 1 ? 50 : (index / (revenueTimeline.length - 1)) * 100;
            const y = 100 - (point.total / highestRevenue) * 100;

            return `${x},${y}`;
        })
        .join(' ');
    const provinceMaxRevenue = Math.max(...provinceBreakdown.map((province) => province.revenue), 1);

    return (
        <>
            <Head title="Admin Dashboard" />

            <div className="space-y-8">
                <section className="overflow-hidden rounded-[2rem] border border-cyan-200/50 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.24),_transparent_28%),radial-gradient(circle_at_88%_18%,_rgba(250,204,21,0.22),_transparent_24%),linear-gradient(135deg,#0f172a_0%,#1d4ed8_46%,#0f766e_100%)] text-white shadow-[0_30px_80px_-32px_rgba(14,116,144,0.55)]">
                    <div className="grid gap-8 px-6 py-8 lg:grid-cols-[1.5fr_0.9fr] lg:px-8">
                        <div className="space-y-5">
                            <Badge className="border border-white/15 bg-white/12 text-white hover:bg-white/12">
                                Online Practice LMS
                            </Badge>
                            <div className="space-y-3">
                                <h1 className="max-w-3xl text-3xl font-semibold tracking-tight lg:text-4xl">
                                    Admin control center for provinces, subscriptions, and revenue.
                                </h1>
                                <p className="max-w-2xl text-sm leading-6 text-slate-200">
                                    This dashboard gives your team one place to manage the LMS hierarchy,
                                    monitor premium access, and track payment performance across provinces.
                                </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                                <HeroMetric
                                    icon={Users}
                                    label="Users"
                                    value={formatNumber(stats.totalUsers)}
                                    meta={`${formatNumber(stats.activeSubscriptions)} active premium`}
                                />
                                <HeroMetric
                                    icon={CircleDollarSign}
                                    label="Revenue"
                                    value={formatMoney(stats.totalRevenue)}
                                    meta={`${formatMoney(stats.currentMonthRevenue)} this month`}
                                />
                                <HeroMetric
                                    icon={BookOpen}
                                    label="LMS Content"
                                    value={formatNumber(stats.questionCount)}
                                    meta={`${formatNumber(stats.quizCount)} quizzes in ${formatNumber(stats.provinceCount)} provinces`}
                                />
                            </div>
                        </div>

                        <div className="rounded-[1.75rem] border border-white/15 bg-white/10 p-5 backdrop-blur">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-300">Monthly growth</p>
                                    <p className="mt-1 text-3xl font-semibold">
                                        {formatGrowth(stats.monthlyGrowth)}
                                    </p>
                                </div>
                                <Sparkles className="h-10 w-10 text-cyan-300" />
                            </div>

                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                <InfoTile label="Provinces" value={formatNumber(stats.provinceCount)} />
                                <InfoTile label="Course containers" value={formatNumber(stats.courseCount)} />
                                <InfoTile label="Quiz banks" value={formatNumber(stats.quizCount)} />
                                <InfoTile label="Questions" value={formatNumber(stats.questionCount)} />
                            </div>

                            <div className="mt-6 flex flex-wrap gap-3">
                                <Button asChild className="bg-white text-slate-900 hover:bg-slate-100">
                                    <Link href="/admin/users/management">Manage users</Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    className="border-white/20 bg-transparent text-white hover:bg-white/10"
                                >
                                    <Link href="/admin/quiz-program">Open quiz program</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        icon={Users}
                        label="Total users"
                        value={formatNumber(stats.totalUsers)}
                        detail="All registered students and admins"
                        tone="from-indigo-500/15 via-violet-500/5 to-transparent"
                        iconTone="bg-indigo-100 text-indigo-700"
                    />
                    <StatCard
                        icon={CreditCard}
                        label="Active subscriptions"
                        value={formatNumber(stats.activeSubscriptions)}
                        detail="Users with live premium access"
                        tone="from-emerald-500/15 via-teal-500/5 to-transparent"
                        iconTone="bg-emerald-100 text-emerald-700"
                    />
                    <StatCard
                        icon={CircleDollarSign}
                        label="Total revenue"
                        value={formatMoney(stats.totalRevenue)}
                        detail="Successful payments collected"
                        tone="from-amber-500/15 via-orange-500/5 to-transparent"
                        iconTone="bg-amber-100 text-amber-700"
                    />
                    <StatCard
                        icon={MapPinned}
                        label="Province coverage"
                        value={formatNumber(stats.provinceCount)}
                        detail="Distinct province catalogs available"
                        tone="from-sky-500/15 via-cyan-500/5 to-transparent"
                        iconTone="bg-sky-100 text-sky-700"
                    />
                </section>

                <section className="grid gap-6 xl:grid-cols-[1.45fr_0.95fr]">
                    <Card className="overflow-hidden border-slate-200 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.35)]">
                        <CardHeader className="space-y-2">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <CardTitle>Revenue overview</CardTitle>
                                    <CardDescription>Six-month payment trend for the LMS.</CardDescription>
                                </div>
                                <Badge variant="secondary">{formatMoney(stats.currentMonthRevenue)} this month</Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="rounded-[1.75rem] border border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.14),_transparent_26%),radial-gradient(circle_at_bottom_right,_rgba(251,191,36,0.16),_transparent_24%),linear-gradient(180deg,#ffffff,#f8fafc)] p-5">
                                <div className="mb-5 grid gap-3 md:grid-cols-3">
                                    <RevenueMiniStat
                                        label="6-month total"
                                        value={formatMoney(totalTimelineRevenue)}
                                        accent="text-cyan-700"
                                    />
                                    <RevenueMiniStat
                                        label="Monthly average"
                                        value={formatMoney(avgTimelineRevenue)}
                                        accent="text-indigo-700"
                                    />
                                    <RevenueMiniStat
                                        label="Peak month"
                                        value={formatMoney(highestRevenue)}
                                        accent="text-amber-700"
                                    />
                                </div>

                                <div className="grid gap-6 lg:grid-cols-[1.45fr_0.9fr]">
                                    <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-sm">
                                        <div className="mb-3 flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium text-slate-900">Revenue graph</p>
                                                <p className="text-xs text-slate-500">Trend with month-by-month markers</p>
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-slate-500">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" />
                                                    Revenue
                                                </span>
                                                <span className="inline-flex items-center gap-1.5">
                                                    <span className="h-2.5 w-2.5 rounded-full bg-fuchsia-500" />
                                                    Peak
                                                </span>
                                            </div>
                                        </div>

                                        <div className="h-64">
                                            <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
                                                <defs>
                                                    <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.42" />
                                                        <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.04" />
                                                    </linearGradient>
                                                    <linearGradient id="revenue-stroke" x1="0" y1="0" x2="1" y2="0">
                                                        <stop offset="0%" stopColor="#06b6d4" />
                                                        <stop offset="100%" stopColor="#8b5cf6" />
                                                    </linearGradient>
                                                </defs>
                                                {[20, 40, 60, 80].map((line) => (
                                                    <line
                                                        key={line}
                                                        x1="0"
                                                        y1={line}
                                                        x2="100"
                                                        y2={line}
                                                        stroke="#e2e8f0"
                                                        strokeDasharray="2 3"
                                                        strokeWidth="0.6"
                                                    />
                                                ))}
                                                <polyline
                                                    fill="url(#revenue-fill)"
                                                    stroke="none"
                                                    points={`0,100 ${chartPoints} 100,100`}
                                                />
                                                <polyline
                                                    fill="none"
                                                    stroke="url(#revenue-stroke)"
                                                    strokeWidth="2.8"
                                                    strokeLinejoin="round"
                                                    strokeLinecap="round"
                                                    points={chartPoints}
                                                />
                                                {revenueTimeline.map((point, index) => {
                                                    const x =
                                                        revenueTimeline.length === 1
                                                            ? 50
                                                            : (index / (revenueTimeline.length - 1)) * 100;
                                                    const y = 100 - (point.total / highestRevenue) * 100;
                                                    const isPeak = point.total === highestRevenue && highestRevenue > 0;

                                                    return (
                                                        <circle
                                                            key={point.label}
                                                            cx={x}
                                                            cy={y}
                                                            r={isPeak ? '3.2' : '2.6'}
                                                            fill={isPeak ? '#d946ef' : '#0891b2'}
                                                            stroke="#ffffff"
                                                            strokeWidth="1.2"
                                                        />
                                                    );
                                                })}
                                            </svg>
                                        </div>

                                        <div className="mt-4 grid grid-cols-6 gap-2 text-xs text-slate-500">
                                            {revenueTimeline.map((point) => (
                                                <div key={point.label} className="rounded-2xl bg-slate-50 px-2 py-2">
                                                    <div className="font-medium text-slate-700">{point.shortLabel}</div>
                                                    <div>{formatCompactMoney(point.total)}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-sm">
                                        <div className="mb-4">
                                            <p className="text-sm font-medium text-slate-900">Month ranking</p>
                                            <p className="text-xs text-slate-500">Relative performance by month</p>
                                        </div>
                                        <div className="space-y-3">
                                            {revenueTimeline
                                                .slice()
                                                .sort((a, b) => b.total - a.total)
                                                .map((point) => (
                                                    <div key={point.label}>
                                                        <div className="mb-1.5 flex items-center justify-between text-xs">
                                                            <span className="font-medium text-slate-700">{point.label}</span>
                                                            <span className="text-slate-500">{formatMoney(point.total)}</span>
                                                        </div>
                                                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                                            <div
                                                                className="h-full rounded-full bg-[linear-gradient(90deg,#06b6d4,#8b5cf6,#f59e0b)]"
                                                                style={{
                                                                    width: `${Math.max(
                                                                        6,
                                                                        Math.round((point.total / highestRevenue) * 100),
                                                                    )}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-3">
                                {subscriptionBreakdown.map((tier) => (
                                    <div
                                        key={tier.key}
                                        className="rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-sm text-slate-500">{tier.label}</p>
                                                <p className="mt-2 text-2xl font-semibold text-slate-950">
                                                    {formatNumber(tier.count)}
                                                </p>
                                            </div>
                                            <Badge className={tierTone[tier.key] ?? 'bg-slate-100 text-slate-700'}>
                                                {shareOfTotal(tier.count, stats.activeSubscriptions)}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-slate-200 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.35)]">
                        <CardHeader>
                            <CardTitle>Quick actions</CardTitle>
                            <CardDescription>Jump into the most common admin workflows.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <QuickLink
                                href="/admin/users/management"
                                icon={ShieldCheck}
                                title="User management"
                                description="Create accounts, reset passwords, and update premium access."
                            />
                            <QuickLink
                                href="/admin/users/premium"
                                icon={CreditCard}
                                title="Premium tiers"
                                description="Review 7-day, 30-day, and lifetime subscriptions."
                            />
                            <QuickLink
                                href="/admin/revenue"
                                icon={CircleDollarSign}
                                title="Revenue reports"
                                description="Inspect payment totals and province performance."
                            />
                            <QuickLink
                                href="/admin/quiz-program"
                                icon={BookOpen}
                                title="Province quiz hierarchy"
                                description="Manage province to category to quiz to question flow."
                            />
                        </CardContent>
                    </Card>
                </section>

                <section className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
                    <Card className="border-slate-200 shadow-sm">
                        <CardHeader>
                            <CardTitle>Province performance</CardTitle>
                            <CardDescription>
                                Revenue and LMS content footprint by province.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="overflow-x-auto">
                            <table className="w-full min-w-[720px] text-left text-sm">
                                <thead className="border-b border-slate-200 text-slate-500">
                                    <tr>
                                        <th className="pb-3 pr-4 font-medium">Province</th>
                                        <th className="pb-3 pr-4 font-medium">Revenue</th>
                                        <th className="pb-3 pr-4 font-medium">Sales</th>
                                        <th className="pb-3 pr-4 font-medium">Courses</th>
                                        <th className="pb-3 pr-4 font-medium">Quizzes</th>
                                        <th className="pb-3 font-medium">Questions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {provinceBreakdown.map((province) => (
                                        <tr key={province.id} className="border-b border-slate-100 last:border-b-0">
                                            <td className="py-4 pr-4">
                                                <div className="font-medium text-slate-950">{province.name}</div>
                                                <div className="text-xs uppercase tracking-wide text-slate-500">
                                                    {province.code}
                                                </div>
                                            </td>
                                            <td className="py-4 pr-4 font-medium text-slate-950">
                                                <div>{formatMoney(province.revenue)}</div>
                                                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                                                    <div
                                                        className="h-full rounded-full bg-[linear-gradient(90deg,#06b6d4,#8b5cf6)]"
                                                        style={{
                                                            width: `${province.revenue > 0 ? Math.max(8, Math.round((province.revenue / provinceMaxRevenue) * 100)) : 0}%`,
                                                        }}
                                                    />
                                                </div>
                                            </td>
                                            <td className="py-4 pr-4">{formatNumber(province.sales)}</td>
                                            <td className="py-4 pr-4">{formatNumber(province.courses)}</td>
                                            <td className="py-4 pr-4">{formatNumber(province.quizzes)}</td>
                                            <td className="py-4">{formatNumber(province.questions)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>

                    <div className="grid gap-6">
                        <Card className="border-slate-200 shadow-sm">
                            <CardHeader>
                                <CardTitle>Recent signups</CardTitle>
                                <CardDescription>Latest student and admin accounts.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {recentUsers.map((user) => (
                                    <div key={user.id} className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="font-medium text-slate-950">{user.name}</p>
                                            <p className="text-sm text-slate-500">{user.email}</p>
                                        </div>
                                        <div className="text-right">
                                            <Badge
                                                className={
                                                    user.subscription_tier
                                                        ? tierTone[user.subscription_tier] ?? 'bg-slate-100 text-slate-700'
                                                        : 'bg-slate-100 text-slate-700'
                                                }
                                            >
                                                {user.subscription_tier
                                                    ? tierLabel[user.subscription_tier] ?? user.subscription_tier
                                                    : user.is_subscribed
                                                      ? 'Premium'
                                                      : 'Free'}
                                            </Badge>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {formatDateTime(user.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card className="border-slate-200 shadow-sm">
                            <CardHeader>
                                <CardTitle>Recent payments</CardTitle>
                                <CardDescription>Latest successful checkout activity.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {recentPayments.map((payment) => (
                                    <div key={payment.id} className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="font-medium text-slate-950">{payment.province}</p>
                                            <p className="text-sm text-slate-500">
                                                {payment.plan_name ?? payment.billing_period ?? 'Subscription payment'}
                                            </p>
                                            {payment.contact_email && (
                                                <p className="text-xs text-slate-400">{payment.contact_email}</p>
                                            )}
                                        </div>
                                        <div className="text-right">
                                            <p className="font-medium text-slate-950">
                                                {formatMoney(payment.amount)}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {formatDateTime(payment.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </section>

                <Card className="border-slate-200 shadow-sm">
                    <CardHeader>
                        <CardTitle>System feature architecture</CardTitle>
                        <CardDescription>
                            Overview of the main administrative modules for the Laravel LMS.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="overflow-x-auto">
                        <table className="w-full min-w-[840px] border-collapse text-left">
                            <thead className="border-b border-slate-200 bg-slate-50">
                                <tr>
                                    <th className="px-4 py-4 text-sm font-semibold text-slate-700">Feature</th>
                                    <th className="px-4 py-4 text-sm font-semibold text-slate-700">Description</th>
                                    <th className="px-4 py-4 text-sm font-semibold text-slate-700">Key components</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {featureArchitecture.map((item) => (
                                    <tr key={item.title} className="transition-colors hover:bg-slate-50">
                                        <td className="px-4 py-4 align-top">
                                            <div className="flex items-center gap-3">
                                                <div className={`rounded-xl p-2 ${item.color}`}>
                                                    <item.icon className="h-5 w-5" />
                                                </div>
                                                <span className="font-medium text-slate-950">{item.title}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-sm leading-6 text-slate-600">
                                            {item.description}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex flex-wrap gap-2">
                                                {item.components.map((component) => (
                                                    <span
                                                        key={component}
                                                        className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                                                    >
                                                        {component}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

function HeroMetric({
    icon: Icon,
    label,
    value,
    meta,
}: {
    icon: typeof Users;
    label: string;
    value: string;
    meta: string;
}) {
    return (
        <div className="rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur">
            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-200">{label}</p>
                <Icon className="h-4 w-4 text-cyan-300" />
            </div>
            <p className="mt-3 text-2xl font-semibold">{value}</p>
            <p className="mt-1 text-xs text-slate-300">{meta}</p>
        </div>
    );
}

function InfoTile({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-2xl border border-white/10 bg-slate-950/20 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-300">{label}</p>
            <p className="mt-2 text-xl font-semibold text-white">{value}</p>
        </div>
    );
}

function StatCard({
    icon: Icon,
    label,
    value,
    detail,
    tone,
    iconTone,
}: {
    icon: typeof Users;
    label: string;
    value: string;
    detail: string;
    tone?: string;
    iconTone?: string;
}) {
    return (
        <Card className={cn('border-slate-200 shadow-sm', tone && `bg-gradient-to-br ${tone}`)}>
            <CardContent className="flex items-start justify-between p-6">
                <div>
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
                    <p className="mt-2 text-sm text-slate-500">{detail}</p>
                </div>
                <div className={cn('rounded-2xl bg-slate-100 p-3 text-slate-700', iconTone)}>
                    <Icon className="h-5 w-5" />
                </div>
            </CardContent>
        </Card>
    );
}

function RevenueMiniStat({
    label,
    value,
    accent,
}: {
    label: string;
    value: string;
    accent?: string;
}) {
    return (
        <div className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-sm">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
            <p className={cn('mt-2 text-2xl font-semibold text-slate-950', accent)}>{value}</p>
        </div>
    );
}

function QuickLink({
    href,
    icon: Icon,
    title,
    description,
}: {
    href: string;
    icon: typeof Users;
    title: string;
    description: string;
}) {
    return (
        <Link
            href={href}
            className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
        >
            <div className="flex items-start gap-3">
                <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                    <Icon className="h-5 w-5" />
                </div>
                <div>
                    <p className="font-medium text-slate-950">{title}</p>
                    <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
                </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>
    );
}

function formatMoney(value: number) {
    return new Intl.NumberFormat('en-CA', {
        style: 'currency',
        currency: 'CAD',
        maximumFractionDigits: 0,
    }).format(value);
}

function formatCompactMoney(value: number) {
    return new Intl.NumberFormat('en-CA', {
        style: 'currency',
        currency: 'CAD',
        notation: 'compact',
        maximumFractionDigits: 1,
    }).format(value);
}

function formatNumber(value: number) {
    return new Intl.NumberFormat('en-US').format(value);
}

function formatGrowth(value: number | null) {
    if (value === null) {
        return 'New';
    }

    return `${value > 0 ? '+' : ''}${value}%`;
}

function shareOfTotal(count: number, total: number) {
    if (total <= 0) {
        return '0%';
    }

    return `${Math.round((count / total) * 100)}%`;
}

function formatDateTime(value: string | null) {
    if (!value) {
        return 'Unknown';
    }

    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date(value));
}
