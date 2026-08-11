import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useMobileOptimization } from '@/hooks/useMobileOptimization';

/**
 * Lightweight 3D rotating shape for hero section
 * Uses Three.js with minimal overhead
 * Automatically disables on low-end devices for better performance
 */
const Hero3DShape: React.FC<{ className?: string }> = ({ className = '' }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const shapeRef = useRef<THREE.Mesh | null>(null);
    const mouseRef = useRef({ x: 0, y: 0 });
    const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
    ).matches;
    const device = useMobileOptimization();

    // Disable 3D shape on very low-end devices or with reduced motion
    if (prefersReducedMotion || (device.isMobile && device.connectionSpeed === 'slow')) {
        return <div ref={containerRef} className={className} />;
    }

    useEffect(() => {
        if (prefersReducedMotion || !containerRef.current) return;

        const container = containerRef.current;
        const width = container.clientWidth;
        const height = container.clientHeight;

        // Scene setup
        const scene = new THREE.Scene();
        sceneRef.current = scene;

        // Camera
        const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        camera.position.z = 3;
        cameraRef.current = camera;

        // Renderer with alpha for transparency
        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit for performance
        renderer.setClearColor(0x000000, 0);
        container.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // Create icosahedron shape with gradient material
        const geometry = new THREE.IcosahedronGeometry(1, 4);
        const material = new THREE.MeshPhongMaterial({
            color: 0x2563eb,
            emissive: 0x1d4ed8,
            shininess: 100,
            wireframe: false,
        });
        const shape = new THREE.Mesh(geometry, material);
        scene.add(shape);
        shapeRef.current = shape;

        // Add lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        const pointLight = new THREE.PointLight(0xffffff, 0.8);
        pointLight.position.set(10, 10, 10);
        scene.add(pointLight);

        const pointLight2 = new THREE.PointLight(0x06b6d4, 0.4);
        pointLight2.position.set(-10, -10, 5);
        scene.add(pointLight2);

        // Mouse tracking for rotation
        const handleMouseMove = (e: MouseEvent) => {
            mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
            mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
        };

        window.addEventListener('mousemove', handleMouseMove);

        // Animation loop
        const animate = () => {
            requestAnimationFrame(animate);

            if (shapeRef.current) {
                // Auto-rotation
                shapeRef.current.rotation.x += 0.0005;
                shapeRef.current.rotation.y += 0.001;

                // Mouse-influenced rotation
                shapeRef.current.rotation.x += (mouseRef.current.y * 0.5 - shapeRef.current.rotation.x) * 0.05;
                shapeRef.current.rotation.y += (mouseRef.current.x * 0.5 - shapeRef.current.rotation.y) * 0.05;
            }

            renderer.render(scene, camera);
        };

        animate();

        // Handle resize
        const handleResize = () => {
            const newWidth = container.clientWidth;
            const newHeight = container.clientHeight;

            camera.aspect = newWidth / newHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(newWidth, newHeight);
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('resize', handleResize);
            renderer.dispose();
            geometry.dispose();
            material.dispose();
            if (container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [prefersReducedMotion]);

    return <div ref={containerRef} className={className} style={{ width: '100%', height: '100%' }} />;
};

export default Hero3DShape;
