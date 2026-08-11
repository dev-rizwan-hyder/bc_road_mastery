import { useEffect, useState } from 'react';

interface DeviceCapabilities {
    isMobile: boolean;
    isTouchDevice: boolean;
    isTablet: boolean;
    isHighDPI: boolean;
    connectionSpeed: 'slow' | 'fast';
}

/**
 * Hook to detect device capabilities and optimize animations accordingly
 */
export function useMobileOptimization(): DeviceCapabilities {
    const [capabilities, setCapabilities] = useState<DeviceCapabilities>({
        isMobile: false,
        isTouchDevice: false,
        isTablet: false,
        isHighDPI: false,
        connectionSpeed: 'fast',
    });

    useEffect(() => {
        // Detect mobile/tablet
        const ua = navigator.userAgent;
        const isMobile =
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
        const isTablet = /(ipad|tablet|playbook|silk)|(android(?!.*mobi))/i.test(ua);
        const isTouchDevice = () => {
            return (
                'ontouchstart' in window ||
                navigator.maxTouchPoints > 0 ||
                (navigator.msMaxTouchPoints || 0) > 0
            );
        };

        // Detect high DPI (retina)
        const isHighDPI = window.devicePixelRatio > 1;

        // Detect connection speed
        const connection = (navigator as any).connection || (navigator as any).mozConnection;
        let connectionSpeed: 'slow' | 'fast' = 'fast';
        if (connection) {
            const effectiveType = connection.effectiveType;
            if (effectiveType === '3g' || effectiveType === '4g') {
                connectionSpeed = 'slow';
            }
        }

        setCapabilities({
            isMobile,
            isTouchDevice: isTouchDevice(),
            isTablet,
            isHighDPI,
            connectionSpeed,
        });
    }, []);

    return capabilities;
}

/**
 * Hook to apply performance optimizations based on device
 * Reduces animation complexity on mobile and low-end devices
 */
export function useDeviceOptimizedAnimations() {
    const device = useMobileOptimization();

    return {
        // Reduce GSAP scrub duration on mobile for better performance
        scrubDuration: device.isMobile ? 0.3 : 0.5,

        // Reduce parallax depth on mobile
        parallaxIntensity: device.isMobile ? 0.2 : 0.5,

        // Reduce tilt effect intensity on touch devices
        tiltIntensity: device.isTouchDevice ? 0.3 : 1,

        // Disable 3D shapes on very low-end devices
        enable3DShapes: !(device.isMobile && device.connectionSpeed === 'slow'),

        // Reduce animation quality on low-DPI
        animationQuality: device.isHighDPI ? 'high' : 'medium',

        // Fewer particles/elements on mobile
        elementCount: device.isMobile ? 0.5 : 1,

        device,
    };
}
