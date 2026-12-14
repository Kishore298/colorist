import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MediaImage from '../components/MediaImage.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { loadGsapWithScrollTrigger } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/media.js';

const RESTORATION_NOTES = [
  'Colour rebalancing across aged release prints',
  'Natural skin-tone recovery & highlight roll-off',
  'Theatrical re-release DCP finishing'
];

export default function RestorationSpotlightSection({ project }) {
  const sectionRef = useRef(null);
  const [restoreProgress, setRestoreProgress] = useState(0);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    if (!project || reduced || !sectionRef.current) {
      setRestoreProgress(1);
      return undefined;
    }

    let ctx = null;
    let cancelled = false;

    loadGsapWithScrollTrigger().then(({ gsap }) => {
      if (cancelled || !sectionRef.current) return;
      ctx = gsap.context(() => {
        const state = { val: 0 };
        gsap.to(state, {
          val: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: '+=110%',
            pin: true,
            scrub: 0.4,
            invalidateOnRefresh: true,
            onUpdate: () => setRestoreProgress(state.val)
          }
        });
      }, sectionRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [project, reduced]);

  if (!project) return null;

  const pct = Math.round(restoreProgress * 100);
  const mediaAsset = project.heroStill || project.poster;

  return (
    <section
      ref={sectionRef}
      className="flex min-h-[85vh] items-center border-b border-suite-hairline py-16 sm:py-24"
    >
      <div className="suite-container suite-grid items-center gap-y-10">
        <div className="col-span-4 space-y-6 sm:col-span-8 lg:col-span-5">
          <TimecodeLabel index="04" timecode="00:04:05:00" label="Restoration Spotlight" />
          <h2 className="suite-display text-4xl sm:text-5xl lg:text-6xl">
            {project.title}
          </h2>
          <p className="text-base leading-relaxed text-suite-muted">
            Archival and classic film restoration grading — rescuing faded colour channels
            into a calibrated theatrical presentation.
          </p>

          <ul className="space-y-2 border-y border-suite-hairline py-4 text-sm text-suite-text/90">
            {RESTORATION_NOTES.map((note, idx) => (
              <li key={note} className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-suite-accent">
                  0{idx + 1}
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-muted">
            <span>
              {project.role || 'Restoration Colorist'}
              {project.language ? ` · ${project.language}` : ''}
            </span>
            <span className="tabular-nums text-suite-accent">
              Restoration pass: {pct}%
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/work/${project.slug}`}
              className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-text transition-colors hover:border-suite-accent"
            >
              <span>Inspect restoration</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            {reduced ? (
              <button
                type="button"
                onClick={() => setRestoreProgress((v) => (v > 0.5 ? 0 : 1))}
                className="border border-suite-hairline px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-muted hover:text-suite-text"
              >
                {restoreProgress > 0.5 ? 'Show archival scan' : 'Show restored master'}
              </button>
            ) : null}
          </div>
        </div>

        <div className="col-span-4 sm:col-span-8 lg:col-span-7">
          <div className="relative aspect-scope overflow-hidden border border-suite-hairline bg-suite-surface">
            {/* Base: aged / faded archival print */}
            <div
              className="absolute inset-0"
              style={{
                filter: 'sepia(0.36) contrast(0.76) saturate(0.42) brightness(1.08)'
              }}
            >
              <MediaImage
                asset={mediaAsset}
                alt={`${project.title} archival scan`}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Scroll-revealed: calibrated restoration */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: `inset(0 ${100 - pct}% 0 0)`,
                filter: 'contrast(1.06) saturate(1.06) brightness(0.98)'
              }}
            >
              <MediaImage
                asset={mediaAsset}
                alt={`${project.title} restored theatrical frame`}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Wipe line */}
            <div
              aria-hidden="true"
              style={{ left: `${pct}%` }}
              className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-suite-accent/90 shadow-[0_0_12px_rgba(201,149,74,0.7)]"
            />

            <span className="pointer-events-none absolute top-3 left-3 border border-suite-hairline bg-suite-bg/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-suite-muted">
              Archival Scan
            </span>
            <span className="pointer-events-none absolute top-3 right-3 border border-suite-accent/60 bg-suite-bg/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-suite-accent">
              Restored Master
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
