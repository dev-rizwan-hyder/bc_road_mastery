import { useEffect, useRef, useState } from 'react';

interface PerformanceMetrics {
    fps: number;
    frameTime: number; // milliseconds
    isLowPerformance: boolean;
}

/**
 * Hook to monitor performance and detect when FPS drops below 60
 * Helps identify performance issues and adjust animations accordingly
 */
export function usePerformanceMonitor(): PerformanceMetrics {
    const [metrics, setMetrics] = useState<PerformanceMetrics>({
        fps: 60,
        frameTime: 16.67,
        isLowPerformance: false,
    });

    const framesRef = useRef<number[]>([]);
    const lastTimeRef = useRef<number>(performance.now());
    const animationIdRef = useRef<number | null>(null);

    useEffect(() => {
        let frameCount = 0;
        let lastSecond = performance.now();

        const measureFrame = () => {
            const now = performance.now();
            const frameTime = now - lastTimeRef.current;

            framesRef.current.push(frameTime);

            // Keep only last 60 frames for calculation
            if (framesRef.current.length > 60) {
                framesRef.current.shift();
            }

            frameCount++;

            // Calculate FPS every second
            if (now - lastSecond >= 1000) {
                const avgFrameTime =
                    framesRef.current.reduce((a, b) => a + b, 0) / framesRef.current.length;
                const fps = Math.round(1000 / avgFrameTime);
                const isLowPerformance = fps < 50;

                setMetrics({
                    fps,
                    frameTime: avgFrameTime,
                    isLowPerformance,
                });

                frameCount = 0;
                lastSecond = now;
            }

            lastTimeRef.current = now;
            animationIdRef.current = requestAnimationFrame(measureFrame);
        };

        animationIdRef.current = requestAnimationFrame(measureFrame);

        return () => {
            if (animationIdRef.current !== null) {
                cancelAnimationFrame(animationIdRef.current);
            }
        };
    }, []);

    return metrics;
}

/**
 * Hook to disable expensive animations on low-performance devices
 */
export function useShouldReduceAnimations(): boolean {
    const [shouldReduce, setShouldReduce] = useState(() => {
        const prefersReducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;
        const isLowEndDevice = navigator.deviceMemory
            ? navigator.deviceMemory <= 4
            : false;
        const isSlowConnection =
            (navigator.connection?.effectiveType || '').includes('slow') ||
            (navigator.connection?.saveData || false);

        return prefersReducedMotion || isLowEndDevice || isSlowConnection;
    });

    useEffect(() => {
        const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        const handleChange = () => {
            setShouldReduce(motionQuery.matches);
        };

        motionQuery.addEventListener('change', handleChange);
        return () => motionQuery.removeEventListener('change', handleChange);
    }, []);

    return shouldReduce;
}
