import { useEffect, useRef, useState } from 'react';
import RgbParadeSvg from '../components/RgbParadeSvg.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';

const STAGE_META = [
  { preset: 'conform', space: 'Camera Raw / XML / AAF', target: 'Timeline Lock' },
  { preset: 'lut', space: 'Show LUT / 3D Cube', target: 'Creative Look' },
  { preset: 'aces', space: 'ACEScct / DCI-P3 / Rec.709', target: 'Colour Pipeline' },
  { preset: 'match', space: 'Primary + Secondary', target: 'Scene Continuity' },
  { preset: 'hdr', space: 'HDR10 / Dolby / SDR Trim', target: 'OTT & Broadcast' },
  { preset: 'dcp', space: 'DCI XYZ 2.6 Gamma', target: 'Qube DCP Master' }
];

export default function PipelineSection({ steps = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef([]);

  useEffect(() => {
    if (!steps.length || typeof IntersectionObserver === 'undefined') return undefined;

    const observers = [];
    stepRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveIndex(idx);
          }
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0.1 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [steps.length]);

  if (!steps.length) return null;

  const activeStep = steps[activeIndex] || steps[0];
  const meta = STAGE_META[activeIndex % STAGE_META.length];

  return (
    <section className="border-b border-suite-hairline bg-suite-surface/30 py-20 sm:py-28">
      <div className="suite-container suite-grid items-start gap-y-12">
        {/* Sticky left column with dynamic RGB Parade scope */}
        <div className="col-span-4 space-y-6 sm:col-span-8 lg:sticky lg:top-24 lg:col-span-5">
          <TimecodeLabel index="05" timecode="00:05:18:12" label="DI Pipeline" />
          <h2 className="suite-display text-4xl sm:text-5xl">
            From conform to <em className="italic text-suite-accent">Qube DCP</em>
          </h2>
          <p className="text-sm leading-relaxed text-suite-muted">
            Full post-production pipeline discipline across camera-original conform,
            scene-referred colour management, and theatrical or OTT delivery.
          </p>

          <div className="border border-suite-hairline bg-suite-bg p-5">
            <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
              <span className="text-suite-accent">
                Stage {String(activeIndex + 1).padStart(2, '0')} — {meta.target}
              </span>
              <span className="text-suite-muted">{meta.space}</span>
            </div>

            <RgbParadeSvg preset={meta.preset} progress={1} />

            <div className="mt-4 flex items-center justify-between border-t border-suite-hairline pt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-suite-muted">
              <span>Active Node: {activeStep?.title}</span>
              <span className="text-suite-text">100 IRE</span>
            </div>
          </div>
        </div>

        {/* Scroll-driven pipeline steps */}
        <div className="col-span-4 border-t border-suite-hairline sm:col-span-8 lg:col-span-7 lg:pl-8">
          {steps.map((step, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={step._id || step.title}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`block w-full border-b border-suite-hairline py-8 text-left transition-colors duration-300 ${
                  isActive ? 'bg-suite-surface/60 px-4' : 'px-2 opacity-65 hover:opacity-95'
                }`}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-baseline">
                  <span
                    className={`font-mono text-xs tracking-[0.2em] sm:col-span-2 ${
                      isActive ? 'text-suite-accent' : 'text-suite-muted'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display text-2xl font-light text-suite-text sm:col-span-5 sm:text-3xl">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-suite-muted sm:col-span-5">
                    {step.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
