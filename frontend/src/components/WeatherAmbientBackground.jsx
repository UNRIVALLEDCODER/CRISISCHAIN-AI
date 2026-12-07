import { useEffect, useRef, useState } from 'react';

const SCENES = ['sunny', 'rain', 'wind'];
const SCENE_FOR_MODE = { sunny: 'sunny', rain: 'rain', wind: 'wind' };
const SCENE_INTERVAL = 6000;
const CROSSFADE_DURATION = 1500;

const createRainParticle = (width, height) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    speed: 250 + Math.random() * 300,
    length: 10 + Math.random() * 20,
    opacity: 0.18 + Math.random() * 0.52,
    drift: 22 + Math.random() * 62,
    thickness: Math.random() > 0.82 ? 1.3 : 0.65,
    phase: Math.random() * Math.PI * 2,
    phaseSpeed: 0.0006 + Math.random() * 0.001
});

const RainCanvas = ({ active, visible, reducedMotion, theme }) => {
    const canvasRef = useRef(null);
    const particlesRef = useRef([]);
    const themeRef = useRef(theme);
    const drawFrameRef = useRef(null);

    useEffect(() => {
        themeRef.current = theme;
        if (reducedMotion) drawFrameRef.current?.();
    }, [theme, reducedMotion]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d', { alpha: true });
        if (!canvas || !context) return undefined;

        let width = 0;
        let height = 0;
        let pixelRatio = 1;
        let frameId = 0;
        let lastFrame = 0;
        let animationPhase = 0;
        const countForViewport = () => Math.max(64, Math.min(280, Math.round((width * height) / 6500)));

        const resize = () => {
            const bounds = canvas.getBoundingClientRect();
            width = bounds.width;
            height = bounds.height;
            pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);
            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

            const count = countForViewport();
            particlesRef.current = particlesRef.current.slice(0, count);
            while (particlesRef.current.length < count) {
                particlesRef.current.push(createRainParticle(width, height));
            }
            for (const particle of particlesRef.current) {
                particle.x = ((particle.x % width) + width) % width;
                particle.y = ((particle.y % height) + height) % height;
            }
        };

        const draw = (delta = 0) => {
            context.clearRect(0, 0, width, height);
            animationPhase += delta;
            const speedScale = reducedMotion ? 0 : Math.min(delta, 40) / 1000;
            const baseColor = themeRef.current === 'dark' ? [103, 232, 249] : [2, 132, 199];

            for (const particle of particlesRef.current) {
                const sway = Math.sin(animationPhase * particle.phaseSpeed + particle.phase) * 3;
                const xOffset = particle.drift * speedScale + sway;
                context.beginPath();
                context.moveTo(particle.x, particle.y);
                context.lineTo(particle.x - particle.length * 0.2, particle.y - particle.length);
                context.strokeStyle = `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, ${particle.opacity})`;
                context.lineWidth = particle.thickness;
                context.lineCap = 'round';
                context.stroke();

                if (speedScale) {
                    particle.x += xOffset;
                    particle.y += particle.speed * speedScale;
                    if (particle.y - particle.length > height) {
                        particle.y = -particle.length - Math.random() * height * 0.18;
                        particle.x = Math.random() * width;
                    }
                    if (particle.x > width + 8) particle.x = -8;
                }
            }
        };

        const animate = (timestamp) => {
            const delta = lastFrame ? timestamp - lastFrame : 16;
            lastFrame = timestamp;
            draw(delta);
            frameId = window.requestAnimationFrame(animate);
        };

        drawFrameRef.current = () => draw();
        resize();
        draw();
        window.addEventListener('resize', resize, { passive: true });

        if (active && visible && !reducedMotion) {
            frameId = window.requestAnimationFrame(animate);
        }

        return () => {
            window.cancelAnimationFrame(frameId);
            window.removeEventListener('resize', resize);
            drawFrameRef.current = null;
        };
    }, [active, visible, reducedMotion]);

    return <canvas ref={canvasRef} className="scene-rain-canvas" aria-hidden="true" />;
};

const WeatherScene = ({ scene, phase, active, visible, reducedMotion, theme }) => (
    <div className={`weather-scene is-${phase}${active ? ' scene-active' : ''}`} data-scene={scene} aria-hidden="true">
        {scene === 'sunny' && (
            <>
                <div className="scene-sun-rays" />
                <div className="scene-sun-glow" />
                <span className="scene-cloud scene-cloud-one" />
                <span className="scene-cloud scene-cloud-two" />
                <span className="scene-cloud scene-cloud-three" />
            </>
        )}
        {scene === 'rain' && (
            <>
                <span className="scene-cloud scene-cloud-one" />
                <span className="scene-cloud scene-cloud-two" />
                <RainCanvas active={active} visible={visible} reducedMotion={reducedMotion} theme={theme} />
                <span className="scene-mist scene-mist-one" />
            </>
        )}
        {scene === 'wind' && (
            <>
                <span className="scene-cloud scene-cloud-two" />
                <span className="scene-cloud scene-cloud-three" />
                <svg className="scene-wind-trails" viewBox="0 0 1440 900" preserveAspectRatio="none">
                    <path className="wind-trail wind-trail-one" d="M-180 260 C90 85 245 100 420 278 S760 476 930 280 S1230 88 1620 292" />
                    <path className="wind-trail wind-trail-two" d="M-160 610 C100 420 310 438 490 625 S810 823 980 625 S1270 438 1600 610" />
                    <path className="wind-trail wind-trail-three" d="M-180 445 C85 265 275 272 450 448 S790 636 970 445 S1285 262 1620 454" />
                    <path className="wind-trail wind-trail-four" d="M-180 790 C90 635 260 627 430 785 S760 910 940 770 S1260 628 1620 800" />
                </svg>
            </>
        )}
    </div>
);

const WeatherAmbientBackground = ({ mode = 'auto', theme = 'light' }) => {
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [isVisible, setIsVisible] = useState(() => document.visibilityState === 'visible');
    const [sceneCycle, setSceneCycle] = useState({ index: 0, outgoing: null, transitionCount: 0, transitionActive: false });
    const currentScene = mode === 'auto' ? SCENES[sceneCycle.index] : SCENE_FOR_MODE[mode] || 'sunny';

    useEffect(() => {
        const updateVisibility = () => {
            const visible = document.visibilityState === 'visible';
            setIsVisible(visible);
            if (!visible) {
                setSceneCycle((current) => ({ ...current, outgoing: null, transitionActive: false }));
            }
        };
        document.addEventListener('visibilitychange', updateVisibility);
        return () => document.removeEventListener('visibilitychange', updateVisibility);
    }, []);

    useEffect(() => {
        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updatePreference = (event) => {
            setPrefersReducedMotion(event.matches);
            if (event.matches) {
                setSceneCycle((current) => ({ ...current, outgoing: null, transitionActive: false }));
            }
        };
        preference.addEventListener('change', updatePreference);
        return () => preference.removeEventListener('change', updatePreference);
    }, []);

    useEffect(() => {
        if (mode !== 'auto' || prefersReducedMotion || !isVisible) return undefined;

        let transitionTimer;
        const sceneTimer = window.setInterval(() => {
            setSceneCycle((current) => ({
                index: (current.index + 1) % SCENES.length,
                outgoing: SCENES[current.index],
                transitionCount: current.transitionCount + 1,
                transitionActive: true
            }));
            window.clearTimeout(transitionTimer);
            transitionTimer = window.setTimeout(() => {
                setSceneCycle((current) => ({ ...current, outgoing: null, transitionActive: false }));
            }, CROSSFADE_DURATION);
        }, SCENE_INTERVAL);

        return () => {
            window.clearInterval(sceneTimer);
            window.clearTimeout(transitionTimer);
        };
    }, [mode, prefersReducedMotion, isVisible]);

    if (mode === 'off') {
        return <div className="weather-ambient is-off" aria-hidden="true" />;
    }

    return (
        <div className="weather-ambient" data-mode={mode} data-page-visible={isVisible} aria-hidden="true">
            {SCENES.map((scene) => {
                const active = mode === 'auto'
                    ? scene === currentScene || scene === sceneCycle.outgoing
                    : scene === currentScene;
                const phase = mode === 'auto' && scene === sceneCycle.outgoing
                    ? 'outgoing'
                    : mode === 'auto' && scene === currentScene && sceneCycle.transitionActive
                        ? 'entering'
                        : 'initial';
                return (
                    <WeatherScene
                        key={scene}
                        scene={scene}
                        phase={phase}
                        active={active}
                        visible={isVisible}
                        reducedMotion={prefersReducedMotion}
                        theme={theme}
                    />
                );
            })}
        </div>
    );
};

export default WeatherAmbientBackground;