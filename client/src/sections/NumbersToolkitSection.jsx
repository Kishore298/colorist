import { useEffect, useRef, useState } from 'react';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { prefersReducedMotion } from '../lib/media.js';

const DEFAULT_TOOLKIT = [
  'DaVinci Resolve',
  'FilmLight Baselight',
  'Assimilate Scratch',
  'Pomfort Livegrade',
  'Qube',
  'Premiere Pro'
];

function AnimatedStat({ value, label }) {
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

  return (
    <div ref={ref} className="border-t border-suite-hairline pt-5">
      <div className="font-display text-5xl font-light text-suite-text sm:text-6xl">
        {display}
      </div>
      <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-muted">
        {label}
      </div>
    </div>
  );
}

export default function NumbersToolkitSection({ stats = [], tools = [] }) {
  const toolList = tools.length > 0 ? tools : DEFAULT_TOOLKIT;

  return (
    <section className="overflow-hidden border-b border-suite-hairline py-20 sm:py-24">
      <div className="suite-container space-y-14">
        <TimecodeLabel index="06" timecode="00:06:30:00" label="Numbers & Toolkit" />

        {stats.length > 0 ? (
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {stats.map((stat) => (
              <AnimatedStat key={stat.label} value={stat.value} label={stat.label} />
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-16 border-y border-suite-hairline bg-suite-surface/60 py-5">
        <div className="suite-container flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
          {toolList.map((tool) => (
            <span
              key={tool}
              className="font-mono text-xs uppercase tracking-[0.22em] text-suite-muted transition-colors hover:text-suite-accent"
            >
              {tool}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
