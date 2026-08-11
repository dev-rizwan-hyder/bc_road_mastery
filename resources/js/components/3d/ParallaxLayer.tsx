import React, { ReactNode, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMobileOptimization } from '@/hooks/useMobileOptimization';

gsap.registerPlugin(ScrollTrigger);

interface ParallaxLayerProps {
    children: ReactNode;
    className?: string;
    speed?: number; // Negative = slower, positive = faster (relative to scroll)
    layer?: 'background' | 'midground' | 'foreground';
}

/**
 * Parallax layer component for depth perception
 * Different layers move at different speeds during scroll
 * Automatically reduces intensity on mobile devices
 */
const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
    children,
    className = '',
    speed = 0.5,
    layer = 'midground',
}) => {
    const ref = useRef<HTMLDivElement>(null);
    const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
    ).matches;
    const device = useMobileOptimization();

    // Reduce parallax on mobile
    const mobileAdjustment = device.isMobile ? 0.3 : 1;
    let adjustedSpeed = speed * mobileAdjustment;
    if (layer === 'background') adjustedSpeed = speed * 0.3; // Slower for background
    if (layer === 'foreground') adjustedSpeed = speed * 1.5; // Faster for foreground

    useEffect(() => {
        if (prefersReducedMotion || !ref.current) return;

        const element = ref.current;

        gsap.set(element, {
            willChange: 'transform',
        });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: element,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.5,
                onUpdate: (self) => {
                    const distance = self.progress * window.innerHeight;
                    gsap.set(element, {
                        y: distance * adjustedSpeed,
                        overwrite: 'auto',
                    });
                },
            },
        });

        return () => {
            tl.kill();
            ScrollTrigger.getAll().forEach((trigger) => {
                if (trigger.vars.trigger === element) {
                    trigger.kill();
                }
            });
        };
    }, [adjustedSpeed, prefersReducedMotion]);

    return (
        <div ref={ref} className={className}>
            {children}
        </div>
    );
};

export default ParallaxLayer;
