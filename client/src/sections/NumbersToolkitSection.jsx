import { useEffect, useRef, useState } from 'react';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { prefersReducedMotion } from '../lib/media.js';

const DEFAULT_TOOLKIT = [
  'DaVinci Resolve',
  'FilmLight Baselight',
  'Assimilate Scratch',
  'Pomfort Livegrade',
  'Qube Mastering (DCP)',
  'Adobe Premiere Pro'
];

function ToolLogo({ name }) {
  const lower = String(name || '').toLowerCase();

  if (lower.includes('resolve') || lower.includes('davinci')) {
    return (
      <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7 shrink-0">
        <circle cx="14" cy="7.5" r="5" fill="#E34B4B" opacity="0.92" />
        <circle cx="8.4" cy="17.2" r="5" fill="#4DB868" opacity="0.92" />
        <circle cx="19.6" cy="17.2" r="5" fill="#4B84E3" opacity="0.92" />
        <circle cx="14" cy="14" r="2.2" fill="#08080A" />
      </svg>
    );
  }

  if (lower.includes('baselight') || lower.includes('filmlight')) {
    return (
      <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7 shrink-0">
        <polygon points="14,3 25,22 3,22" fill="none" stroke="#ECE8E1" strokeWidth="1.5" />
        <polygon points="14,7 20,19 8,19" fill="url(#bl-grad)" />
        <defs>
          <linearGradient id="bl-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E34B4B" />
            <stop offset="50%" stopColor="#C9954A" />
            <stop offset="100%" stopColor="#4B84E3" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  if (lower.includes('scratch') || lower.includes('assimilate')) {
    return (
      <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7 shrink-0">
        <rect x="2.5" y="2.5" width="23" height="23" rx="3" fill="#1E1012" stroke="#D9383A" strokeWidth="1.4" />
        <path d="M9 20L14 8L19 20M11 16H17" stroke="#ECE8E1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    );
  }

  if (lower.includes('livegrade') || lower.includes('pomfort')) {
    return (
      <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7 shrink-0">
        <rect x="4" y="4" width="20" height="20" rx="4" fill="#0E1B26" stroke="#3FA9F5" strokeWidth="1.4" />
        <polyline
          points="7,15 11,15 13,9 15.5,19 18,13 21,13"
          fill="none"
          stroke="#3FA9F5"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (lower.includes('qube') || lower.includes('dcp')) {
    return (
      <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7 shrink-0">
        <polygon points="14,3 24,8.5 24,19.5 14,25 4,19.5 4,8.5" fill="#141418" stroke="#C9954A" strokeWidth="1.4" />
        <polyline points="4,8.5 14,14 24,8.5" fill="none" stroke="#C9954A" strokeWidth="1.3" />
        <line x1="14" y1="14" x2="14" y2="25" stroke="#C9954A" strokeWidth="1.3" />
      </svg>
    );
  }

  if (lower.includes('premiere')) {
    return (
      <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7 shrink-0">
        <rect x="2.5" y="2.5" width="23" height="23" rx="4" fill="#00005B" stroke="#9999FF" strokeWidth="1.3" />
        <text
          x="14"
          y="18.2"
          textAnchor="middle"
          fill="#9999FF"
          fontFamily="sans-serif"
          fontWeight="700"
          fontSize="11.5"
        >
          Pr
        </text>
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7 shrink-0">
      <circle cx="14" cy="14" r="9" fill="none" stroke="#C9954A" strokeWidth="1.4" />
      <circle cx="14" cy="14" r="3" fill="#ECE8E1" />
    </svg>
  );
}

function AnimatedStat({ value, label, index }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(value);
  const numericMatch = String(value).match(/^(\d+)(.*)$/);

  useEffect(() => {
    if (!numericMatch || prefersReducedMotion() || !ref.current) return undefined;
    const target = Number(numericMatch[1]);
    const suffix = numericMatch[2] || '';
    let triggered = false;
    let rafId = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || triggered) return;
        triggered = true;
        const start = performance.now();
        const duration = 900;

        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setDisplay(`${Math.round(target * eased)}${suffix}`);
          if (t < 1) {
            rafId = requestAnimationFrame(step);
          }
        };
        rafId = requestAnimationFrame(step);
      },
      { threshold: 0.3 }
    );

    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value]);

  const matchDisplay = String(display).match(/^(\d+)(.*)$/);
  const mainNum = matchDisplay ? matchDisplay[1] : display;
  const suffixChar = matchDisplay ? matchDisplay[2] : '';

  return (
    <div
      ref={ref}
      className="group relative flex flex-col justify-between gap-6 p-6 transition-colors duration-300 hover:bg-suite-raised/50 sm:p-8"
    >
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-suite-muted">
        <span>0{index + 1}</span>
        <span className="h-1.5 w-1.5 rounded-full bg-suite-hairline transition-colors group-hover:bg-suite-accent" />
      </div>

      <div>
        <div className="font-display text-6xl font-light leading-none tracking-tight text-suite-text sm:text-7xl">
          <span>{mainNum}</span>
          {suffixChar ? (
            <span className="text-suite-accent">{suffixChar}</span>
          ) : null}
        </div>
        <div className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-muted">
          {label}
        </div>
      </div>
    </div>
  );
}

export default function NumbersToolkitSection({ stats = [], tools = [] }) {
  const toolList = tools.length > 0 ? tools : DEFAULT_TOOLKIT;

  return (
    <section className="relative overflow-hidden border-b border-suite-hairline py-20 sm:py-28">
      <div className="suite-container space-y-12">
        <div className="suite-grid items-end gap-y-6">
          <div className="col-span-4 space-y-4 sm:col-span-8 lg:col-span-7">
            <TimecodeLabel label="Numbers & Toolkit" />
            <h2 className="suite-display text-4xl sm:text-6xl">
              Calibrated craft, <em className="italic text-suite-accent">built for cinema</em>
            </h2>
          </div>
          <p className="col-span-4 text-sm leading-relaxed text-suite-muted sm:col-span-8 lg:col-span-5">
            Theatrical DI grading, classic film restorations, and multi-format finishing
            pipelines across Tamil, Telugu, and Malayalam cinema.
          </p>
        </div>

        {stats.length > 0 ? (
          <div className="relative border border-suite-hairline bg-suite-surface/40">
            <div className="grid grid-cols-2 divide-x divide-y divide-suite-hairline lg:grid-cols-4 lg:divide-y-0">
              {stats.map((stat, idx) => (
                <AnimatedStat
                  key={stat.label}
                  index={idx}
                  value={stat.value}
                  label={stat.label}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Continuous logo + tool marquee matching container width with subtle side fades */}
      <div className="suite-container mt-16 space-y-4">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-suite-muted">
          <span>Suite Systems &amp; Mastering</span>
          <span>ACES · DCI-P3 · Rec.709</span>
        </div>

        <div className="suite-marquee-wrap relative overflow-hidden border border-suite-hairline bg-suite-surface/60 py-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-suite-bg/85 to-transparent sm:w-12"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-suite-bg/85 to-transparent sm:w-12"
          />

          <div className="suite-marquee-track items-center gap-8 px-6">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                aria-hidden={dupIdx === 1}
                className="flex shrink-0 items-center gap-8"
              >
                {toolList.map((tool) => (
                  <div
                    key={`${dupIdx}-${tool}`}
                    className="inline-flex shrink-0 items-center gap-3.5 border border-suite-hairline bg-suite-raised/80 px-5 py-3 transition-colors hover:border-suite-accent/60"
                  >
                    <ToolLogo name={tool} />
                    <span className="whitespace-nowrap font-mono text-xs uppercase tracking-[0.18em] text-suite-text">
                      {tool}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
