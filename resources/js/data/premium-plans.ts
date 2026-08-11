export type PremiumPlan = {
    id?: number;
    handle?: string;
    name: string;
    subtitle: string;
    amount?: number;
    old_amount?: number | null;
    price: string;
    oldPrice: string | null;
    save: string | null;
    badge: string | null;
    featured?: boolean;
    accentClass: string;
    accent_class?: string | null;
    planSlug: string;
    billing_label?: string | null;
    billingLabel: string;
    access_label?: string;
    duration_days?: number | null;
    billing_period?: string | null;
    subscription_tier?: string;
    is_active?: boolean;
    is_featured?: boolean;
    sort_order?: number;
    stripe_payment_link_url?: string | null;
    features: string[];
};

export const PREMIUM_PLANS: PremiumPlan[] = [
    {
        name: '7-Day Express',
        subtitle: 'The focused, no-fluff prep plan',
        price: '39',
        oldPrice: '49',
        save: '10',
        badge: null,
        accentClass: 'from-sky-500 via-blue-600 to-blue-700',
        planSlug: '7-day-express',
        billingLabel: 'CAD / 7 days',
        features: [
            'No refunds after purchase',
            'All 270 exam-like questions',
            'Unlimited exam simulators',
            '360-degree Virtual Road Simulations',
            'Driving Genie AI and Challenge Bank',
            '3 Cheat Sheets',
            'Personalized study plan',
        ],
    },
    {
        name: '30-Day All-Access',
        subtitle: 'Learn at your pace',
        price: '59',
        oldPrice: '75',
        save: '16',
        badge: 'Best value',
        featured: true,
        accentClass: 'from-blue-600 via-indigo-600 to-indigo-700',
        planSlug: '30-day-all-access',
        billingLabel: 'CAD / month',
        features: [
            'No refunds after purchase',
            'All 270 exam-like questions',
            'Unlimited exam simulators',
            '360-degree Virtual Road Simulations',
            'Driving Genie AI and Challenge Bank',
            '3 Cheat Sheets',
            'Personalized study plan',
        ],
    },
    {
        name: '1-Year All-Access',
        subtitle: 'Best for long-term confidence and retakes',
        price: '99',
        oldPrice: '129',
        save: '30',
        badge: 'Popular yearly',
        accentClass: 'from-cyan-500 via-sky-600 to-blue-700',
        planSlug: '1-year-all-access',
        billingLabel: 'CAD / year',
        features: [
            'No refunds after purchase',
            'All 270 exam-like questions',
            'Unlimited exam simulators',
            '360-degree Virtual Road Simulations',
            'Driving Genie AI and Challenge Bank',
            '3 Cheat Sheets',
            'Personalized study plan',
        ],
    },
    {
        name: 'Lifetime Unlimited',
        subtitle: 'One-time payment, never pay again',
        price: '159',
        oldPrice: null,
        save: null,
        badge: 'Lifetime peace of mind',
        accentClass: 'from-emerald-500 via-teal-600 to-cyan-700',
        planSlug: 'lifetime-unlimited',
        billingLabel: 'CAD one-time payment',
        features: [
            'No refunds after purchase',
            'All 270 exam-like questions',
            'Unlimited exam simulators',
            '360-degree Virtual Road Simulations',
            'Driving Genie AI and Challenge Bank',
            '3 Cheat Sheets',
            'Personalized study plan',
            'Family Sharing (3 people)',
        ],
    },
];

export function provinceToCheckoutSlug(province?: string) {
    return province?.toLowerCase().trim().replace(/\s+/g, '-') || 'canada';
}
