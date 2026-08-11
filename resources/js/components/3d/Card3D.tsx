import React, { ReactNode } from 'react';
import { useMouseTilt } from '@/hooks/use3d';

interface Card3DProps {
    children: ReactNode;
    className?: string;
    intensity?: number;
    style?: React.CSSProperties;
}

/**
 * 3D Card with mouse-tracking tilt effect
 * Responds to cursor movement for premium 3D depth
 */
const Card3D: React.FC<Card3DProps> = ({
    children,
    className = '',
    intensity = 1,
    style = {},
}) => {
    const ref = useMouseTilt(intensity);

    return (
        <div
            ref={ref}
            className={className}
            style={{
                perspective: '1000px',
                transformStyle: 'preserve-3d',
                willChange: 'transform',
                ...style,
            }}
        >
            <div
                style={{
                    transformStyle: 'preserve-3d',
                    transition: 'transform 0.6s ease-out',
                }}
            >
                {children}
            </div>
        </div>
    );
};

export default Card3D;
