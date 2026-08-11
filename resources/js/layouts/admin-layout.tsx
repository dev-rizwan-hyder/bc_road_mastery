import { Link, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronRight,
    CreditCard,
    LayoutDashboard,
    LogOut,
    MapPin,
    Menu,
    Package,
    Search,
    Settings,
    Users,
    X,
} from 'lucide-react';
import React, { createContext, useContext, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';

interface AdminLayoutProps {
    children: React.ReactNode;
    title?: string;
}

const AdminLayoutContext = createContext(false);

const AdminLayout: React.FC<AdminLayoutProps> = ({
    children,
    title = 'Admin Dashboard',
}) => {
    const isNestedAdminLayout = useContext(AdminLayoutContext);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [expandedSections, setExpandedSections] = useState<string[]>([
        'users',
        'provinces',
    ]);
    const page = usePage();
    const { auth } = page.props;
    const getInitials = useInitials();

    if (isNestedAdminLayout) {
        return <>{children}</>;
    }

    const componentTitleMap: Record<string, string> = {
        'admin/dashboard': 'Dashboard',
        'admin/Users': 'Users',
        'admin/users/management': 'User Management',
        'admin/users/premium': 'Premium Users',
        'admin/subscriptions/index': 'Subscriptions',
        'admin/subscriptions/show': 'Subscription Details',
        'admin/Revenue': 'Revenue',
        'admin/Packages': 'Packages',
        'admin/ProvinceBooks': 'Province Books',
        'admin/Provinces': 'Provinces',
        'admin/provinces/index': 'Provinces',
        'admin/provinces/questions': 'Question Management',
        'admin/ProvinceQuizProgram': 'Quiz Program',
        'admin/ProvinceQuizProgramShow': 'Province Quiz Program',
        'admin/ProvinceQuizQuestions': 'Manage Quiz Questions',
        'admin/Quizzes': 'Quizzes',
        'admin/Questions': 'Questions',
        'admin/settings': 'Settings',
    };
    const resolvedTitle =
        title === 'Admin Dashboard'
            ? (componentTitleMap[page.component] ?? title)
            : title;

    const menuItems = [
        {
            title: 'Dashboard',
            href: '/admin/dashboard',
            icon: LayoutDashboard,
            badge: null,
        },
        {
            title: 'Users',
            href: '/admin/users',
            icon: Users,
            badge: null,
            children: [
                {
                    title: 'All users',
                    href: '/admin/users',
                    description: 'Free and premium overview',
                },
                {
                    title: 'Premium users',
                    href: '/admin/users/premium',
                    description: 'Filter by billing period',
                },
                {
                    title: 'User management',
                    href: '/admin/users/management',
                    description: 'Create users and edit subscriptions',
                },
            ],
        },
        {
            title: 'Provinces',
            href: '/admin/provinces',
            icon: MapPin,
            badge: null,
            children: [
                {
                    title: 'Province list',
                    href: '/admin/provinces',
                    description: 'Provinces master list',
                },
                {
                    title: 'Books',
                    href: '/admin/books',
                    description: 'Upload premium province books',
                },
                {
                    title: 'Quiz program',
                    href: '/admin/quiz-program',
                    description: '15-slot template per province',
                },
                {
                    title: 'Manage Questions',
                    href: '/admin/quiz-program/questions',
                    description: 'Select province → quiz → manage questions',
                },
                {
                    title: 'Quizzes (legacy)',
                    href: '/admin/quizzes',
                    description: 'Course containers',
                },
                {
                    title: 'Questions',
                    href: '/admin/questions',
                    description: 'Question bank',
                },
            ],
        },
        {
            title: 'Revenue',
            href: '/admin/revenue',
            icon: CreditCard,
            badge: null,
        },
        {
            title: 'Packages',
            href: '/admin/packages',
            icon: Package,
            badge: null,
        },
        {
            title: 'Settings',
            href: '/admin/settings',
            icon: Settings,
            badge: null,
        },
    ];

    const toggleSection = (section: string) => {
        setExpandedSections((prev) =>
            prev.includes(section)
                ? prev.filter((s) => s !== section)
                : [...prev, section],
        );
    };

    const isActive = (href: string) => {
        return window.location.pathname === href;
    };

    const isParentActive = (children: any[]) => {
        return children.some((child) => isActive(child.href));
    };

    return (
        <AdminLayoutContext.Provider value={true}>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                {/* Mobile sidebar overlay */}
                {sidebarOpen && (
                    <div
                        className="bg-opacity-50 fixed inset-0 z-40 bg-black lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <div
                    className={cn(
                        'fixed inset-y-0 left-0 z-50 w-64 transform bg-white shadow-lg transition-transform duration-300 ease-in-out lg:translate-x-0 dark:bg-gray-800',
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
                    )}
                >
                    <div className="flex h-full flex-col">
                        {/* Sidebar header */}
                        <div className="flex h-16 items-center justify-between border-b border-gray-200 px-6 dark:border-gray-700">
                            <div className="flex items-center space-x-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                                    <LayoutDashboard className="h-5 w-5 text-white" />
                                </div>
                                <span className="text-xl font-bold text-gray-900 dark:text-white">
                                    Admin
                                </span>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="lg:hidden"
                                onClick={() => setSidebarOpen(false)}
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        {/* Navigation */}
                        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
                            {menuItems.map((item) => (
                                <div key={item.title}>
                                    {item.children ? (
                                        <div>
                                            <button
                                                onClick={() =>
                                                    toggleSection(
                                                        item.title.toLowerCase(),
                                                    )
                                                }
                                                className={cn(
                                                    'flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                                    isParentActive(
                                                        item.children,
                                                    )
                                                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                                                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700',
                                                )}
                                            >
                                                <div className="flex items-center space-x-3">
                                                    <item.icon className="h-5 w-5" />
                                                    <span>{item.title}</span>
                                                </div>
                                                {expandedSections.includes(
                                                    item.title.toLowerCase(),
                                                ) ? (
                                                    <ChevronDown className="h-4 w-4" />
                                                ) : (
                                                    <ChevronRight className="h-4 w-4" />
                                                )}
                                            </button>

                                            {expandedSections.includes(
                                                item.title.toLowerCase(),
                                            ) && (
                                                <div className="mt-1 ml-8 space-y-1">
                                                    {item.children.map(
                                                        (child) => (
                                                            <Link
                                                                key={child.href}
                                                                href={
                                                                    child.href
                                                                }
                                                                className={cn(
                                                                    'block rounded-lg px-3 py-2 text-sm transition-colors',
                                                                    isActive(
                                                                        child.href,
                                                                    )
                                                                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                                                                        : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-700/50',
                                                                )}
                                                            >
                                                                <div>
                                                                    {
                                                                        child.title
                                                                    }
                                                                </div>
                                                                <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-500">
                                                                    {
                                                                        child.description
                                                                    }
                                                                </div>
                                                            </Link>
                                                        ),
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <Link
                                            href={item.href}
                                            className={cn(
                                                'flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                                isActive(item.href)
                                                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                                                    : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700',
                                            )}
                                        >
                                            <item.icon className="h-5 w-5" />
                                            <span>{item.title}</span>
                                            {item.badge && (
                                                <Badge
                                                    variant="secondary"
                                                    className="ml-auto"
                                                >
                                                    {item.badge}
                                                </Badge>
                                            )}
                                        </Link>
                                    )}
                                </div>
                            ))}
                        </nav>

                        {/* User section */}
                        <div className="border-t border-gray-200 p-4 dark:border-gray-700">
                            <div className="flex items-center space-x-3">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage
                                        src={auth.user?.avatar}
                                        alt={auth.user?.name}
                                    />
                                    <AvatarFallback>
                                        {getInitials(auth.user?.name || '')}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                                        {auth.user?.name}
                                    </p>
                                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                                        Administrator
                                    </p>
                                </div>
                            </div>
                            <div className="mt-3">
                                <Link
                                    href="/logout"
                                    method="post"
                                    className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span>Logout</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main content */}
                <div className="min-h-screen lg:ml-64">
                    {/* Top bar */}
                    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                            <div className="flex items-center space-x-4">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="lg:hidden"
                                    onClick={() => setSidebarOpen(true)}
                                >
                                    <Menu className="h-5 w-5" />
                                </Button>
                                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                                    {resolvedTitle}
                                </h1>
                            </div>

                            <div className="flex items-center space-x-4">
                                {/* Search */}
                                <div className="hidden items-center space-x-2 text-sm md:flex">
                                    <div className="relative">
                                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search..."
                                            className="rounded-lg border border-gray-300 bg-white py-2 pr-4 pl-10 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        />
                                    </div>
                                </div>

                                {/* User menu */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            className="relative h-8 w-8 rounded-full"
                                        >
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage
                                                    src={auth.user?.avatar}
                                                    alt={auth.user?.name}
                                                />
                                                <AvatarFallback>
                                                    {getInitials(
                                                        auth.user?.name || '',
                                                    )}
                                                </AvatarFallback>
                                            </Avatar>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        className="w-56"
                                        align="end"
                                    >
                                        <div className="flex items-center justify-start gap-2 p-2">
                                            <div className="flex flex-col space-y-1 leading-none">
                                                <p className="font-medium">
                                                    {auth.user?.name}
                                                </p>
                                                <p className="w-[200px] truncate text-sm text-muted-foreground">
                                                    {auth.user?.email}
                                                </p>
                                            </div>
                                        </div>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/admin/settings"
                                                className="w-full"
                                            >
                                                <Settings className="mr-2 h-4 w-4" />
                                                Settings
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/logout"
                                                method="post"
                                                className="w-full"
                                            >
                                                <LogOut className="mr-2 h-4 w-4" />
                                                Log out
                                            </Link>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    </header>

                    {/* Page content */}
                    <main className="p-4 sm:p-6 lg:p-8">{children}</main>
                </div>
            </div>
        </AdminLayoutContext.Provider>
    );
};

export default AdminLayout;
