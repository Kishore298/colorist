import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MediaImage from '../components/MediaImage.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { loadGsapWithScrollTrigger } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/media.js';

const DEFAULT_RESTORATION_NOTES = [
  'Colour rebalancing across aged release prints',
  'Natural skin-tone recovery & highlight roll-off',
  'Theatrical re-release DCP finishing'
];

const DEFAULT_RESTORATION_SUMMARY =
  'Archival and classic film restoration grading — rescuing faded colour channels into a calibrated theatrical presentation.';

export default function RestorationSpotlightSection({ projects = [], project = null }) {
  const items = useMemo(() => {
    if (Array.isArray(projects) && projects.length > 0) return projects;
    return project ? [project] : [];
  }, [projects, project]);

  const sectionRef = useRef(null);
  const stRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [restoreProgress, setRestoreProgress] = useState(0);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    if (activeIndex >= items.length && items.length > 0) {
      setActiveIndex(0);
    }
  }, [items.length, activeIndex]);

  useEffect(() => {
    if (!items.length || reduced || !sectionRef.current) {
      setRestoreProgress(1);
      return undefined;
    }

    let ctx = null;
    let cancelled = false;
    const count = items.length;

    loadGsapWithScrollTrigger().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !sectionRef.current) return;
      ctx = gsap.context(() => {
        stRef.current = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${count * 100}%`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = Math.max(0, Math.min(1, self.progress));
            const scaled = p * count;
            const idx = Math.min(count - 1, Math.floor(scaled));
            const localProgress = p >= 1 ? 1 : scaled - idx;
            const mapped = Math.min(1, localProgress / 0.86);
            setActiveIndex(idx);
            setRestoreProgress(mapped);
          },
          onLeave: () => {
            setActiveIndex(count - 1);
            setRestoreProgress(1);
          },
          onLeaveBack: () => {
            setActiveIndex(0);
            setRestoreProgress(0);
          }
        });
      }, sectionRef);
    });

    return () => {
      cancelled = true;
      stRef.current = null;
      ctx?.revert();
    };
  }, [items.length, reduced]);

  const jumpToItem = (targetIdx) => {
    if (reduced || !stRef.current) {
      setActiveIndex(targetIdx);
      setRestoreProgress(1);
      return;
    }
    const st = stRef.current;
    const count = items.length;
    const segmentFraction = (targetIdx + 0.86) / count;
    const targetY = st.start + (st.end - st.start) * Math.min(0.99, segmentFraction);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  if (!items.length) return null;

  const active = items[activeIndex] || items[0];
  const pct = Math.round(restoreProgress * 100);

  const hasCustomBefore = Boolean(active.restoration?.beforeImage?.publicUrl);
  const beforeAsset = active.restoration?.beforeImage || active.heroStill || active.poster;
  const afterAsset = active.restoration?.afterImage || active.heroStill || active.poster;
  const beforeLabel = active.restoration?.beforeLabel || 'Archival Scan';
  const afterLabel = active.restoration?.afterLabel || 'Restored Master';
  const summary = active.restoration?.summary?.trim() || DEFAULT_RESTORATION_SUMMARY;
  const notes =
    Array.isArray(active.restoration?.notes) && active.restoration.notes.length > 0
      ? active.restoration.notes
      : DEFAULT_RESTORATION_NOTES;

  return (
    <section
      ref={sectionRef}
      className="flex min-h-[88vh] items-center border-b border-suite-hairline py-16 sm:py-24"
    >
      <div className="suite-container space-y-8">
        {items.length > 1 ? (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-suite-hairline pb-4">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Restoration titles">
              {items.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item._id || item.slug}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => jumpToItem(idx)}
                    className={`border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      isSelected
                        ? 'border-suite-accent bg-suite-accent/15 text-suite-text'
                        : idx < activeIndex
                          ? 'border-suite-hairline bg-suite-raised text-suite-text/70 hover:text-suite-text'
                          : 'border-suite-hairline bg-suite-surface text-suite-muted hover:text-suite-text'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')} · {item.title}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => jumpToItem((activeIndex - 1 + items.length) % items.length)}
                aria-label="Previous restoration"
                className="inline-flex h-8 w-8 items-center justify-center border border-suite-hairline bg-suite-surface text-suite-text hover:border-suite-accent"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => jumpToItem((activeIndex + 1) % items.length)}
                aria-label="Next restoration"
                className="inline-flex h-8 w-8 items-center justify-center border border-suite-hairline bg-suite-surface text-suite-text hover:border-suite-accent"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}

        <div className="suite-grid items-center gap-y-10">
          <div className="col-span-4 space-y-6 sm:col-span-8 lg:col-span-5">
            <TimecodeLabel label="Restoration Spotlight" />
            <h2 className="suite-display text-4xl sm:text-5xl lg:text-6xl">
              {active.title}
            </h2>
            <p className="text-base leading-relaxed text-suite-muted">{summary}</p>

            <ul className="space-y-2 border-y border-suite-hairline py-4 text-sm text-suite-text/90">
              {notes.map((note, idx) => (
                <li key={`${idx}-${note}`} className="flex items-center gap-3">
                  <span className="font-mono text-[10px] text-suite-accent">
                    0{idx + 1}
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-muted">
              <span>
                {active.role || 'Restoration Colorist'}
                {active.language ? ` · ${active.language}` : ''}
              </span>
              <span className="tabular-nums text-suite-accent">
                Restoration pass: {pct}%
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/work/${active.slug}`}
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
                  {restoreProgress > 0.5 ? `Show ${beforeLabel}` : `Show ${afterLabel}`}
                </button>
              ) : null}
            </div>
          </div>

          <div className="col-span-4 sm:col-span-8 lg:col-span-7">
            <div className="relative aspect-scope overflow-hidden border border-suite-hairline bg-suite-surface">
              {/* Before: uploaded Archival Scan image, or CSS-simulated fallback when no separate scan is uploaded */}
              <div
                className="absolute inset-0"
                style={
                  hasCustomBefore
                    ? undefined
                    : { filter: 'sepia(0.36) contrast(0.76) saturate(0.42) brightness(1.08)' }
                }
              >
                <MediaImage
                  asset={beforeAsset}
                  alt={`${active.title} — ${beforeLabel}`}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* After: Restored Master image revealed by scroll */}
              <div
                className="absolute inset-0"
                style={{
                  clipPath: `inset(0 ${100 - pct}% 0 0)`,
                  filter: hasCustomBefore
                    ? undefined
                    : 'contrast(1.06) saturate(1.06) brightness(0.98)'
                }}
              >
                <MediaImage
                  asset={afterAsset}
                  alt={`${active.title} — ${afterLabel}`}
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
                {beforeLabel}
              </span>
              <span className="pointer-events-none absolute top-3 right-3 border border-suite-accent/60 bg-suite-bg/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-suite-accent">
                {afterLabel}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
