import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMobileOptimization } from './useMobileOptimization';

gsap.registerPlugin(ScrollTrigger);

/**
 * Hook for mouse-tracking 3D tilt effect
 * Returns a ref and mouse event handlers for 3D card tilt
 */
export function useMouseTilt(intensity = 1) {
    const elementRef = useRef<HTMLDivElement>(null);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const device = useMobileOptimization();

    useEffect(() => {
        // Disable on touch devices where mouse tracking doesn't work well
        if (prefersReducedMotion || !elementRef.current || device.isTouchDevice) {
            return;
        }

        const element = elementRef.current;
        const rect = element.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const handleMouseMove = (e: MouseEvent) => {
            const x = e.clientX - rect.left - centerX;
            const y = e.clientY - rect.top - centerY;

            const rotateX = -(y / centerY) * (10 * intensity);
            const rotateY = (x / centerX) * (10 * intensity);

            gsap.to(element, {
                rotationX: rotateX,
                rotationY: rotateY,
                transformPerspective: 1000,
                duration: 0.6,
                overwrite: 'auto',
            });
        };

        const handleMouseLeave = () => {
            gsap.to(element, {
                rotationX: 0,
                rotationY: 0,
                duration: 0.6,
                ease: 'power2.out',
                overwrite: 'auto',
            });
        };

        element.addEventListener('mousemove', handleMouseMove);
        element.addEventListener('mouseleave', handleMouseLeave);

        return () => {
            element.removeEventListener('mousemove', handleMouseMove);
            element.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, [intensity, prefersReducedMotion]);

    return elementRef;
}

/**
 * Hook for scroll-based parallax effect
 * Creates depth perception through different scroll speeds
 */
export function useScrollParallax(speed = 0.5) {
    const elementRef = useRef<HTMLDivElement>(null);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    useEffect(() => {
        if (prefersReducedMotion || !elementRef.current) return;

        const element = elementRef.current;

        gsap.to(element, {
            y: 'random(-100, 100)',
            scrollTrigger: {
                trigger: element,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.5,
                onUpdate: (self) => {
                    gsap.set(element, {
                        y: self.getVelocity() * speed * 0.01,
                        overwrite: 'auto',
                    });
                },
                markers: false,
            },
        });

        return () => {
            ScrollTrigger.getAll().forEach(trigger => {
                if (trigger.vars.trigger === element) {
                    trigger.kill();
                }
            });
        };
    }, [speed, prefersReducedMotion]);

    return elementRef;
}

/**
 * Hook for scroll-reveal 3D animations
 * Animates elements in 3D space as they enter the viewport
 */
export function useScrollReveal3D(options = {}) {
    const elementRef = useRef<HTMLDivElement>(null);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    useEffect(() => {
        if (prefersReducedMotion || !elementRef.current) return;

        const element = elementRef.current;
        const defaults = {
            rotateX: 60,
            rotateY: -20,
            translateZ: -300,
            opacity: 0,
            duration: 1,
            ease: 'back.out',
            ...options,
        };

        // Set initial state
        gsap.set(element, {
            rotateX: defaults.rotateX,
            rotateY: defaults.rotateY,
            translateZ: defaults.translateZ,
            opacity: defaults.opacity,
            transformPerspective: 1200,
        });

        // Animate on scroll
        gsap.to(element, {
            rotateX: 0,
            rotateY: 0,
            translateZ: 0,
            opacity: 1,
            duration: defaults.duration,
            ease: defaults.ease,
            scrollTrigger: {
                trigger: element,
                start: 'top 80%',
                end: 'center 50%',
                scrub: false,
                markers: false,
            },
        });

        return () => {
            ScrollTrigger.getAll().forEach(trigger => {
                if (trigger.vars.trigger === element) {
                    trigger.kill();
                }
            });
        };
    }, [options, prefersReducedMotion]);

    return elementRef;
}

/**
 * Hook for staggered 3D reveal on scroll
 * Useful for revealing multiple elements in sequence
 */
export function useScrollReveal3DStagger(itemSelector: string, options = {}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    useEffect(() => {
        if (prefersReducedMotion || !containerRef.current) return;

        const items = containerRef.current.querySelectorAll(itemSelector);
        const defaults = {
            rotateX: 60,
            opacity: 0,
            y: 50,
            stagger: 0.1,
            duration: 0.8,
            ease: 'back.out',
            ...options,
        };

        items.forEach((item) => {
            gsap.set(item, {
                rotateX: defaults.rotateX,
                opacity: defaults.opacity,
                y: defaults.y,
                transformPerspective: 1000,
            });
        });

        gsap.to(items, {
            rotateX: 0,
            opacity: 1,
            y: 0,
            duration: defaults.duration,
            ease: defaults.ease,
            stagger: defaults.stagger,
            scrollTrigger: {
                trigger: containerRef.current,
                start: 'top 80%',
                end: 'center 50%',
                scrub: false,
                markers: false,
            },
        });

        return () => {
            ScrollTrigger.getAll().forEach(trigger => {
                if (trigger.vars.trigger === containerRef.current) {
                    trigger.kill();
                }
            });
        };
    }, [itemSelector, options, prefersReducedMotion]);

    return containerRef;
}
