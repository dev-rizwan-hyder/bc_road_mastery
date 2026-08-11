import { Link } from '@inertiajs/react';
import {
    BookOpen,
    ClipboardList,
    CreditCard,
    Crown,
    LayoutGrid,
    Settings,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { books, courses, dashboard, subscribe } from '@/routes';
import { dashboard as premiumDashboard } from '@/routes/premium';
import { edit as profileSettings } from '@/routes/profile';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Practice Quizzes',
        href: courses(),
        icon: ClipboardList,
    },
    {
        title: 'Books',
        href: books(),
        icon: BookOpen,
    },
    {
        title: 'Your Plan',
        href: premiumDashboard(),
        icon: Crown,
    },
    {
        title: 'Upgrade',
        href: subscribe(),
        icon: CreditCard,
    },
    {
        title: 'Settings',
        href: profileSettings(),
        icon: Settings,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
