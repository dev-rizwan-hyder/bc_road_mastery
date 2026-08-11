import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login, register } from '@/routes';
import { BookOpen, Users, CheckCircle, Zap } from 'lucide-react';
import DriverTestsLogo from '@/components/driver-tests-logo';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Welcome - Driver Tests" />
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
                {/* Header/Navigation */}
                <header className="border-b border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md">
                    <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                        <DriverTestsLogo size="md" showText={true} />
                        <nav className="flex items-center gap-4">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                                    >
                                        Log in
                                    </Link>
                                    {canRegister && (
                                        <Link
                                            href={register()}
                                            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                                        >
                                            Sign up
                                        </Link>
                                    )}
                                </>
                            )}
                        </nav>
                    </div>
                </header>
                {/* Main Content */}
                <main className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
                        {/* Hero Section */}
                        <div className="space-y-6">
                            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
                                Master Your Driver Tests
                            </h1>
                            <p className="text-xl text-gray-700 dark:text-gray-300">
                                Practice with comprehensive quizzes, real exam questions, and province-specific road signs. Prepare with confidence for your driver's license exam.
                            </p>
                            <div className="flex gap-4 pt-4">
                                {!auth.user && (
                                    <>
                                        <Link
                                            href={register()}
                                            className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
                                        >
                                            Get Started Free
                                        </Link>
                                        <Link
                                            href={login()}
                                            className="px-6 py-3 rounded-lg border-2 border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 font-semibold hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors"
                                        >
                                            Sign In
                                        </Link>
                                    </>
                                )}
                                {auth.user && (
                                    <Link
                                        href={dashboard()}
                                        className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
                                    >
                                        Go to Dashboard
                                    </Link>
                                )}
                            </div>
                        </div>

                        {/* Features Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow">
                                <BookOpen className="w-8 h-8 text-blue-600 mb-3" />
                                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Comprehensive Quizzes</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Practice with hundreds of questions covering all topics</p>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow">
                                <CheckCircle className="w-8 h-8 text-green-600 mb-3" />
                                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Real Exam Content</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Learn from actual license exam questions</p>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow">
                                <Users className="w-8 h-8 text-purple-600 mb-3" />
                                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Province-Specific</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Questions and signs specific to your province</p>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow">
                                <Zap className="w-8 h-8 text-yellow-600 mb-3" />
                                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Instant Results</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Get immediate feedback on your performance</p>
                            </div>
                        </div>
                    </div>

                    {/* Additional Features Section */}
                    <div className="mt-16 py-16 border-t border-gray-200 dark:border-gray-700">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
                            Why Choose Driver Tests?
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 text-center">
                                <div className="text-4xl font-bold text-blue-600 mb-2">500+</div>
                                <p className="text-gray-700 dark:text-gray-300">Practice Questions</p>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 text-center">
                                <div className="text-4xl font-bold text-green-600 mb-2">13</div>
                                <p className="text-gray-700 dark:text-gray-300">Canadian Provinces</p>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 text-center">
                                <div className="text-4xl font-bold text-purple-600 mb-2">10K+</div>
                                <p className="text-gray-700 dark:text-gray-300">Active Users</p>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
