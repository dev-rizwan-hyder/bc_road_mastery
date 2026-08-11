import React, { ReactNode, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ParallaxLayerConfig {
    id: string;
    depth: number; // 0 = background (slowest), 1 = midground, 2 = foreground (fastest)
    element?: ReactNode;
    className?: string;
    opacity?: number; // 0-1 for fade effect
}

interface ParallaxSectionProps {
    children?: ReactNode;
    className?: string;
    layers?: ParallaxLayerConfig[];
    minParallaxDepth?: number;
    maxParallaxDepth?: number;
}

/**
 * Parallax section with depth-layered scrolling
 * Creates premium depth perception through multiple layers moving at different speeds
 */
const ParallaxSection: React.FC<ParallaxSectionProps> = ({
    children,
    className = '',
    layers = [],
    minParallaxDepth = -0.3,
    maxParallaxDepth = 0.3,
}) => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const layerRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
    const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
    ).matches;

    useEffect(() => {
        if (prefersReducedMotion || !sectionRef.current || layers.length === 0) {
            return;
        }

        // Set up parallax for each layer
        layers.forEach((layer) => {
            const layerElement = layerRefs.current[layer.id];
            if (!layerElement) return;

            // Calculate speed based on depth (0 = slowest, 1 = fastest)
            const speedMultiplier = layer.depth * 2; // Range: 0 - 2
            const parallaxDepth =
                minParallaxDepth + (maxParallaxDepth - minParallaxDepth) * speedMultiplier;

            // Set initial transform
            gsap.set(layerElement, {
                willChange: 'transform',
                transformOrigin: 'center center',
            });

            // Animate on scroll
            gsap.to(layerElement, {
                y: (self: any) => {
                    const scrollProgress = self.progress;
                    return scrollProgress * window.innerHeight * parallaxDepth;
                },
                opacity: layer.opacity !== undefined ? layer.opacity : 1,
                ease: 'none',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 0.5,
                    markers: false,
                    onUpdate: (self) => {
                        const distance = self.progress * window.innerHeight;
                        gsap.set(layerElement, {
                            y: distance * parallaxDepth,
                            overwrite: 'auto',
                        });
                    },
                },
            });
        });

        return () => {
            ScrollTrigger.getAll().forEach((trigger) => {
                if (trigger.vars.trigger === sectionRef.current) {
                    trigger.kill();
                }
            });
        };
    }, [layers, minParallaxDepth, maxParallaxDepth, prefersReducedMotion]);

    return (
        <section
            ref={sectionRef}
            className={`relative overflow-hidden ${className}`}
            style={{
                perspective: '1200px',
            }}
        >
            {/* Render background layers */}
            {layers.map((layer) => (
                <div
                    key={layer.id}
                    ref={(el) => {
                        if (el) layerRefs.current[layer.id] = el;
                    }}
                    className={`absolute inset-0 ${layer.className || ''}`}
                    style={{
                        zIndex: -Math.floor(layer.depth * 10),
                        willChange: 'transform',
                        transform: 'translateZ(0)',
                    }}
                >
                    {layer.element}
                </div>
            ))}

            {/* Main content on top */}
            <div
                className="relative z-10"
                style={{
                    willChange: 'transform',
                    transform: 'translateZ(0)',
                }}
            >
                {children}
            </div>
        </section>
    );
};

export default ParallaxSection;
