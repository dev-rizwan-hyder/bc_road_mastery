import React from 'react';
import { Link } from '@inertiajs/react';
import { Facebook, Twitter, Instagram } from 'lucide-react';
import DriverTestsLogo from '@/components/driver-tests-logo';
import { contact } from '@/routes';

const LandingFooter: React.FC = () => {
    const footerLinks = {
        Products: [
            { name: 'Driver Test Prep', href: '/courses' },
            { name: 'Practice Tests', href: '/courses' },
            { name: 'Study Guides', href: '/books' },
        ],
        Company: [
            { name: 'Careers', href: '#' },
            { name: 'Blog', href: '#' },
            { name: 'Press', href: '#' },
        ],
        Support: [
            { name: 'Help Center', href: contact() },
            { name: 'FAQ', href: '#' },
            { name: 'Terms of Service', href: '/terms' },
        ],
        Legal: [
            { name: 'Privacy Policy', href: '/privacy' },
            { name: 'Terms of Service', href: '/terms' },
            { name: 'Cookie Policy', href: '/cookies' },
            { name: 'Refund Policy', href: '/refund' },
        ],
    };

    return (
        <footer>
            <div className="bg-blue-700 py-6 text-center">
                <h3 className="text-xl font-bold text-white">Ready to Pass Your Driving Test?</h3>
                <div className="mt-3 flex items-center justify-center gap-3">
                    <Link href="/courses" className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-slate-100">
                        Start for Free
                    </Link>
                    <Link href="/packages" className="rounded-md bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-300">
                        Upgrade to Premium
                    </Link>
                </div>
            </div>

            <div className="bg-slate-900 text-slate-100">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
                        <div className="lg:col-span-1">
                            <div className="mb-4">
                                <DriverTestsLogo size="md" showText={true} className="text-white" />
                            </div>
                            <p className="mb-6 text-sm text-slate-300">
                                Master British Columbia's driving test with expert prep — clear, modern, and proven.
                            </p>

                            <div className="flex space-x-4">
                                <a href="#" className="text-slate-400 transition-colors hover:text-white">
                                    <Facebook className="h-5 w-5" />
                                </a>
                                <a href="#" className="text-slate-400 transition-colors hover:text-white">
                                    <Twitter className="h-5 w-5" />
                                </a>
                                <a href="#" className="text-slate-400 transition-colors hover:text-white">
                                    <Instagram className="h-5 w-5" />
                                </a>
                            </div>
                        </div>

                        {Object.entries(footerLinks).map(([category, links]) => (
                            <div key={category}>
                                <h3 className="mb-4 text-lg font-semibold text-white">{category}</h3>
                                <ul className="space-y-2">
                                    {links.map((link) => (
                                        <li key={link.name}>
                                            <Link
                                                href={link.href}
                                                className="text-sm text-slate-300 transition-colors hover:text-white"
                                            >
                                                {link.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="mt-10 border-t border-slate-800 pt-6">
                        <div className="flex flex-col items-center justify-between md:flex-row">
                            <p className="text-sm text-slate-400">© {new Date().getFullYear()} BC Road Mastery. All rights reserved.</p>
                            <div className="mt-4 flex space-x-6 md:mt-0">
                                <Link href="/privacy" className="text-sm text-slate-300 hover:text-white">Privacy Policy</Link>
                                <Link href="/terms" className="text-sm text-slate-300 hover:text-white">Terms of Service</Link>
                                <Link href="/cookies" className="text-sm text-slate-300 hover:text-white">Cookie Policy</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default LandingFooter;
