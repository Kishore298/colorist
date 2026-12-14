import { useCallback, useEffect, useRef, useState } from 'react';
import { loadGsapCore } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/media.js';
import RgbParadeSvg from './RgbParadeSvg.jsx';

const FULL_NAME = 'Chittacang Vijayadas';
const INTRO_STORAGE_KEY = 'cv_intro_seen';

export function shouldPlayIntro(settings) {
  if (typeof window === 'undefined') return false;
  if (settings && settings.introEnabled === false) return false;
  if (sessionStorage.getItem(INTRO_STORAGE_KEY) === '1') return false;
  return true;
}

export default function OpeningIntro({ heroPosterUrl, onComplete }) {
  const rootRef = useRef(null);
  const grainRef = useRef(null);
  const flickerRef = useRef(null);
  const beamRef = useRef(null);
  const canvasRef = useRef(null);
  const nameCharsRef = useRef([]);
  const titleRef = useRef(null);
  const frameWrapRef = useRef(null);
  const gradedLayerRef = useRef(null);
  const wipeLineRef = useRef(null);
  const scopeWrapRef = useRef(null);

  const [skipVisible, setSkipVisible] = useState(false);
  const [timecode, setTimecode] = useState('00:00:00:00');
  const [gradeProgress, setGradeProgress] = useState(0);
  const [posterLoaded, setPosterLoaded] = useState(!heroPosterUrl);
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

  // 2-second safety timeout if hero poster fails to load in time
  useEffect(() => {
    if (!heroPosterUrl) {
      setPosterLoaded(true);
      return undefined;
    }
    if (posterLoaded) return undefined;

    const timeout = setTimeout(() => {
      finishIntro();
    }, 2000);

    return () => clearTimeout(timeout);
  }, [heroPosterUrl, posterLoaded, finishIntro]);

  // Particle canvas (~60 drifting dust motes in projector beam)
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

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.7 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.35,
      alpha: 0.15 + Math.random() * 0.4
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

  // Main GSAP 3.8s timeline (or 0.4s reduced-motion fade)
  useEffect(() => {
    let cancelled = false;
    let tcInterval = null;

    const skipTimer = setTimeout(() => {
      if (!cancelled) setSkipVisible(true);
    }, 500);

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

    // 24fps timecode counter
    let frame = 0;
    tcInterval = setInterval(() => {
      frame += 1;
      const secs = Math.floor(frame / 24);
      const ff = frame % 24;
      setTimecode(
        `00:00:${String(secs).padStart(2, '0')}:${String(ff).padStart(2, '0')}`
      );
    }, 1000 / 24);

    loadGsapCore().then((gsap) => {
      if (cancelled || completedRef.current) return;

      const gradeState = { val: 0 };
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => finishIntro()
      });
      tlRef.current = tl;

      // 0.0 - 0.6s: grain & soft 24fps gate flicker
      tl.fromTo(grainRef.current, { opacity: 0 }, { opacity: 0.06, duration: 0.5 }, 0);
      tl.to(
        flickerRef.current,
        {
          opacity: 0.07,
          duration: 0.042,
          repeat: 11,
          yoyo: true,
          ease: 'none'
        },
        0.05
      );

      // 0.6 - 1.6s: projector cone + particles sweep in
      tl.fromTo(
        beamRef.current,
        { opacity: 0, scaleY: 0.7 },
        { opacity: 1, scaleY: 1, duration: 0.9, ease: 'power2.out' },
        0.6
      );

      // 1.0 - 2.4s: masked letter-by-letter name + subtitle
      tl.fromTo(
        nameCharsRef.current.filter(Boolean),
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.028,
          ease: 'cubic-bezier(0.22, 1, 0.36, 1)'
        },
        1.0
      );
      tl.fromTo(
        titleRef.current,
        { opacity: 0, letterSpacing: '0.35em' },
        { opacity: 1, letterSpacing: '0.24em', duration: 0.6 },
        1.75
      );

      // 1.4 - 3.0s: 2.39:1 letterbox opens in flat log state + RGB parade scope wipe
      tl.fromTo(
        frameWrapRef.current,
        { opacity: 0, scaleY: 0.15 },
        { opacity: 1, scaleY: 1, duration: 0.5, ease: 'power2.out' },
        1.4
      );
      tl.fromTo(
        scopeWrapRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.45 },
        1.5
      );

      // Vertical wipe from ungraded log -> final grade (1.85s - 2.95s)
      tl.fromTo(
        wipeLineRef.current,
        { x: 0, opacity: 1 },
        {
          x: () => frameWrapRef.current?.offsetWidth || 768,
          duration: 1.05,
          ease: 'power2.inOut'
        },
        1.85
      );
      tl.fromTo(
        gradedLayerRef.current,
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 1.05, ease: 'power2.inOut' },
        1.85
      );
      tl.to(
        gradeState,
        {
          val: 1,
          duration: 1.05,
          ease: 'power2.inOut',
          onUpdate: () => setGradeProgress(gradeState.val)
        },
        1.85
      );

      // 3.0 - 3.8s: letterbox expands & transitions cleanly into the hero
      tl.to(
        scopeWrapRef.current,
        { opacity: 0, duration: 0.3 },
        3.0
      );
      tl.to(
        frameWrapRef.current,
        { scale: 1.18, opacity: 0, duration: 0.65, ease: 'power3.inOut' },
        3.05
      );
      tl.to(
        rootRef.current,
        { opacity: 0, duration: 0.55, ease: 'power2.out' },
        3.25
      );
    });

    return () => {
      cancelled = true;
      clearTimeout(skipTimer);
      if (tcInterval) clearInterval(tcInterval);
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
      {/* Hidden preloader for hero poster */}
      {heroPosterUrl ? (
        <img
          src={heroPosterUrl}
          alt=""
          onLoad={() => setPosterLoaded(true)}
          onError={() => finishIntro()}
          className="hidden"
        />
      ) : null}

      {/* Grain + 24fps gate flicker */}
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
      <div
        ref={flickerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#ECE8E1] opacity-0"
      />

      {/* Projector beam + particle canvas */}
      <div
        ref={beamRef}
        aria-hidden="true"
        style={{ transformOrigin: 'top center' }}
        className="pointer-events-none absolute inset-x-0 top-0 h-full opacity-0"
      >
        <div
          className="mx-auto h-full w-full max-w-5xl"
          style={{
            background:
              'radial-gradient(ellipse 55% 75% at 50% 0%, rgba(236, 232, 225, 0.12), rgba(201, 149, 74, 0.05) 45%, transparent 80%)'
          }}
        />
      </div>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />

      {/* Top bar: Timecode & Skip */}
      <div className="suite-container relative z-10 flex items-center justify-between pt-6">
        <span className="font-mono text-xs tabular-nums tracking-[0.22em] text-suite-muted">
          {timecode}
        </span>

        <button
          type="button"
          onClick={finishIntro}
          className={`border border-suite-hairline bg-suite-surface/80 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-text transition-opacity duration-300 hover:border-suite-accent ${
            skipVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          Skip intro
        </button>
      </div>

      {/* Center stage: Name + 2.39:1 ungraded-to-graded frame + RGB Parade scope */}
      <div className="suite-container relative z-10 flex flex-1 flex-col items-center justify-center gap-6 py-6">
        <div className="text-center">
          <h2 className="overflow-hidden font-display text-3xl font-light tracking-tight text-suite-text sm:text-5xl md:text-6xl">
            {FULL_NAME.split('').map((ch, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  nameCharsRef.current[idx] = el;
                }}
                className="inline-block opacity-0"
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </h2>
          <p
            ref={titleRef}
            className="mt-2 font-mono text-[11px] uppercase tracking-[0.24em] text-suite-accent opacity-0"
          >
            Senior DI Colorist
          </p>
        </div>

        {/* 2.39:1 letterbox frame */}
        <div
          ref={frameWrapRef}
          className="relative aspect-scope w-full max-w-3xl overflow-hidden border border-suite-hairline bg-suite-surface opacity-0"
        >
          {/* Base: Ungraded flat log state */}
          <div
            className="absolute inset-0"
            style={{ filter: 'brightness(1.14) contrast(0.68) saturate(0.26)' }}
          >
            {heroPosterUrl ? (
              <img
                src={heroPosterUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#2B2B30] via-[#3A352F] to-[#232327]" />
            )}
            <span className="absolute top-3 left-3 font-mono text-[9px] uppercase tracking-[0.2em] text-suite-text/75">
              Log-C / Ungraded
            </span>
          </div>

          {/* Revealed: Graded calibrated look */}
          <div
            ref={gradedLayerRef}
            className="absolute inset-0"
            style={{
              clipPath: 'inset(0 100% 0 0)',
              filter: 'contrast(1.06) saturate(1.1) brightness(0.98)'
            }}
          >
            {heroPosterUrl ? (
              <img
                src={heroPosterUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#0B0B0E] via-[#2A1F13] to-[#08080A]" />
            )}
            <span className="absolute top-3 right-3 font-mono text-[9px] uppercase tracking-[0.2em] text-suite-accent">
              DCI-P3 / Final Grade
            </span>
          </div>

          {/* Vertical wipe needle */}
          <div
            ref={wipeLineRef}
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[2px] bg-suite-accent shadow-[0_0_12px_rgba(201,149,74,0.8)]"
          />
        </div>

        {/* Synced RGB Parade SVG scope */}
        <div
          ref={scopeWrapRef}
          className="w-full max-w-md border border-suite-hairline bg-suite-surface/85 px-4 py-3 opacity-0"
        >
          <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-suite-muted">
            <span>RGB Parade Scope</span>
            <span className="tabular-nums text-suite-accent">
              {Math.round(gradeProgress * 100)}% Graded
            </span>
          </div>
          <RgbParadeSvg progress={gradeProgress} />
        </div>
      </div>

      <div className="suite-container relative z-10 pb-6 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-suite-muted">
        Calibrating Grading Suite · 24 fps
      </div>
    </div>
  );
}
