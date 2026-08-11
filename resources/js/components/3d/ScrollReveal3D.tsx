import React, { ReactNode } from 'react';
import { useScrollReveal3D } from '@/hooks/use3d';

interface ScrollReveal3DProps {
    children: ReactNode;
    className?: string;
    rotateX?: number;
    rotateY?: number;
    translateZ?: number;
    duration?: number;
    delay?: number;
}

/**
 * Scroll-triggered 3D reveal animation
 * Elements rotate and translate in 3D space as they enter viewport
 */
const ScrollReveal3D: React.FC<ScrollReveal3DProps> = ({
    children,
    className = '',
    rotateX = 60,
    rotateY = -20,
    translateZ = -300,
    duration = 1,
    delay = 0,
}) => {
    const ref = useScrollReveal3D({
        rotateX,
        rotateY,
        translateZ,
        duration,
        delay,
    });

    return (
        <div
            ref={ref}
            className={className}
            style={{
                perspective: '1200px',
                transformStyle: 'preserve-3d',
                willChange: 'transform, opacity',
            }}
        >
            {children}
        </div>
    );
};

export default ScrollReveal3D;
