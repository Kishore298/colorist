import { useCallback, useEffect, useRef, useState } from 'react';
import { loadGsapCore } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/media.js';

const FIRST_NAME = 'Chittacang';
const LAST_NAME = 'Vijayadas';
const INTRO_STORAGE_KEY = 'cv_intro_seen';

export default function OpeningIntro({ onComplete }) {
  const rootRef = useRef(null);
  const grainRef = useRef(null);
  const glowRef = useRef(null);
  const canvasRef = useRef(null);
  const firstCharsRef = useRef([]);
  const lastCharsRef = useRef([]);
  const roleRef = useRef(null);
  const gradedTextLayerRef = useRef(null);
  const lightSweepRef = useRef(null);
  const rgbHairlineRef = useRef(null);
  const textStageRef = useRef(null);

  const [skipVisible, setSkipVisible] = useState(false);
  const completedRef = useRef(false);
  const tlRef = useRef(null);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    if (tlRef.current) {
      tlRef.current.kill();
      tlRef.current = null;
    }
    onComplete?.();
  }, [onComplete]);

  // Subtle floating dust particles in dark suite ambient light
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.6 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -0.1 - Math.random() * 0.25,
      alpha: 0.08 + Math.random() * 0.25
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(236, 232, 225, ${p.alpha})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // 3.4s Box-free Typography Grading Sequence
  useEffect(() => {
    let cancelled = false;

    const skipTimer = setTimeout(() => {
      if (!cancelled) setSkipVisible(true);
    }, 400);

    if (prefersReducedMotion()) {
      const reducedTimer = setTimeout(() => {
        if (!cancelled) finishIntro();
      }, 400);
      return () => {
        cancelled = true;
        clearTimeout(skipTimer);
        clearTimeout(reducedTimer);
      };
    }

    loadGsapCore().then((gsap) => {
      if (cancelled || completedRef.current) return;

      const tl = gsap.timeline({
        onComplete: () => finishIntro()
      });
      tlRef.current = tl;

      // 0.0 - 0.5s: ambient grain & soft projector glow fade in
      tl.fromTo(grainRef.current, { opacity: 0 }, { opacity: 0.05, duration: 0.45 }, 0);
      tl.fromTo(
        glowRef.current,
        { opacity: 0, scale: 0.85 },
        { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' },
        0.1
      );

      // 0.35 - 1.45s: letter-by-letter masked reveal in flat ungraded muted tone
      tl.fromTo(
        firstCharsRef.current.filter(Boolean),
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.032,
          ease: 'power3.out'
        },
        0.35
      );

      tl.fromTo(
        lastCharsRef.current.filter(Boolean),
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.032,
          ease: 'power3.out'
        },
        0.7
      );

      tl.fromTo(
        roleRef.current,
        { opacity: 0, y: 10, letterSpacing: '0.36em' },
        { opacity: 1, y: 0, letterSpacing: '0.24em', duration: 0.7, ease: 'power2.out' },
        1.05
      );

      // 1.45 - 2.45s: optical light beam grades the text directly (no box!)
      tl.fromTo(
        lightSweepRef.current,
        { xPercent: -120, opacity: 0 },
        {
          xPercent: 220,
          opacity: 1,
          duration: 1.05,
          ease: 'power2.inOut'
        },
        1.45
      );

      tl.fromTo(
        gradedTextLayerRef.current,
        { clipPath: 'inset(0 100% 0 0)' },
        {
          clipPath: 'inset(0 0% 0 0)',
          duration: 0.95,
          ease: 'power2.inOut'
        },
        1.5
      );

      tl.fromTo(
        rgbHairlineRef.current,
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 0.85, duration: 0.75, ease: 'power3.out' },
        1.7
      );

      // 2.65 - 3.4s: clean dissolve straight into Hero
      tl.to(
        textStageRef.current,
        { y: -14, opacity: 0, duration: 0.65, ease: 'power2.inOut' },
        2.65
      );
      tl.to(
        rootRef.current,
        { opacity: 0, duration: 0.6, ease: 'power2.out' },
        2.8
      );
    });

    return () => {
      cancelled = true;
      clearTimeout(skipTimer);
      if (tlRef.current) {
        tlRef.current.kill();
        tlRef.current = null;
      }
    };
  }, [finishIntro]);

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label="Opening calibration sequence"
      className="fixed inset-0 z-[70] flex flex-col justify-between overflow-hidden bg-[#08080A] text-[#ECE8E1]"
    >
      {/* Subtle film grain */}
      <div
        ref={grainRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 mix-blend-overlay"
      >
        <svg className="h-full w-full">
          <filter id="intro-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" />
          </filter>
          <rect width="100%" height="100%" filter="url(#intro-grain)" />
        </svg>
      </div>

      {/* Soft overhead suite light */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 45% at 50% 45%, rgba(201, 149, 74, 0.08), transparent 75%)'
        }}
      />

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />

      {/* Top Skip control */}
      <div className="suite-container relative z-10 flex items-center justify-end pt-6">
        <button
          type="button"
          onClick={finishIntro}
          className={`border border-suite-hairline bg-suite-surface/70 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-text backdrop-blur-sm transition-opacity duration-300 hover:border-suite-accent ${
            skipVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          Skip intro
        </button>
      </div>

      {/* Box-free centered typography stage */}
      <div
        ref={textStageRef}
        className="suite-container relative z-10 flex flex-1 flex-col items-center justify-center text-center"
      >
        <div className="relative inline-block overflow-hidden py-4">
          {/* Optical light sweep passing directly over the text */}
          <div
            ref={lightSweepRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-28 -skew-x-12 opacity-0"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(201, 149, 74, 0.28), rgba(236, 232, 225, 0.32), transparent)'
            }}
          />

          {/* Base layer: Ungraded flat log typography */}
          <h2 className="font-display text-5xl leading-[0.98] font-light tracking-[-0.02em] text-suite-muted/65 sm:text-7xl lg:text-[6.25rem]">
            <span className="inline-block overflow-hidden align-bottom">
              {FIRST_NAME.split('').map((ch, idx) => (
                <span
                  key={`u1-${idx}`}
                  ref={(el) => {
                    firstCharsRef.current[idx] = el;
                  }}
                  className="inline-block opacity-0"
                >
                  {ch}
                </span>
              ))}
            </span>{' '}
            <em className="inline-block overflow-hidden font-light italic align-bottom">
              {LAST_NAME.split('').map((ch, idx) => (
                <span
                  key={`u2-${idx}`}
                  ref={(el) => {
                    lastCharsRef.current[idx] = el;
                  }}
                  className="inline-block opacity-0"
                >
                  {ch}
                </span>
              ))}
            </em>
          </h2>

          {/* Graded layer: Revealed left-to-right directly over the text */}
          <h2
            ref={gradedTextLayerRef}
            aria-hidden="true"
            style={{ clipPath: 'inset(0 100% 0 0)' }}
            className="pointer-events-none absolute inset-x-0 top-4 font-display text-5xl leading-[0.98] font-light tracking-[-0.02em] text-[#ECE8E1] drop-shadow-[0_0_24px_rgba(201,149,74,0.2)] sm:text-7xl lg:text-[6.25rem]"
          >
            <span>{FIRST_NAME}</span>{' '}
            <em className="font-light italic text-[#C9954A]">{LAST_NAME}</em>
          </h2>
        </div>

        {/* Ultra-thin 1px RGB spectrum hairline (no box!) */}
        <div
          ref={rgbHairlineRef}
          aria-hidden="true"
          style={{
            transformOrigin: 'center',
            background:
              'linear-gradient(90deg, transparent, rgba(200,75,75,0.75) 28%, rgba(78,168,106,0.75) 50%, rgba(74,123,200,0.75) 72%, transparent)'
          }}
          className="mt-3 h-[1px] w-48 opacity-0 sm:w-72"
        />

        <p
          ref={roleRef}
          className="mt-5 font-mono text-[11px] uppercase tracking-[0.24em] text-suite-text/80 opacity-0 sm:text-xs"
        >
          Senior DI Colorist · Chennai
        </p>
      </div>

      <div className="h-12" />
    </div>
  );
}
