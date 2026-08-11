import React from 'react';
import LandingHeader from '@/components/landing-header';
import LandingFooter from '@/components/landing-footer';

interface LandingLayoutProps {
    children: React.ReactNode;
    showAuth?: boolean;
    /** Stacks header + footer twice at the top (province landing pages). */
    duplicateChrome?: boolean;
}

const LandingLayout: React.FC<LandingLayoutProps> = ({
    children,
    showAuth = true,
    duplicateChrome = false,
}) => {
    return (
        <div className="flex min-h-screen w-full flex-col overflow-x-hidden">
            {duplicateChrome ? (
                <>
                    <LandingHeader showAuth={showAuth} />
                    <LandingFooter />
                    <LandingHeader showAuth={showAuth} />
                    <LandingFooter />
                </>
            ) : (
                <LandingHeader showAuth={showAuth} />
            )}
            
            <main className="min-w-0 flex-grow overflow-x-hidden">
                {children}
            </main>
            {!duplicateChrome && <LandingFooter />}
        </div>
    );
};

export default LandingLayout;
