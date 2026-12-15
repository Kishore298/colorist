import { ChevronLeft, ChevronRight, GripVertical } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import MediaImage from '../components/MediaImage.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { prefersReducedMotion } from '../lib/media.js';

export default function LookLabSection({ items = [] }) {
  const [index, setIndex] = useState(0);
  const [split, setSplit] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const frameRef = useRef(null);

  useEffect(() => {
    if (index >= items.length && items.length > 0) {
      setIndex(0);
    }
  }, [items.length, index]);

  // Auto-advance every 3 seconds when multiple comparisons exist
  useEffect(() => {
    if (items.length <= 1 || isDragging || paused || prefersReducedMotion()) {
      return undefined;
    }
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [items.length, isDragging, paused]);

  const updateFromClientX = useCallback((clientX) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(0, Math.min(100, pct)));
  }, []);

  if (!items.length) return null;

  const active = items[index] || items[0];
  const beforeLabel = active.beforeLabel || 'Source';
  const afterLabel = active.afterLabel || 'Final Grade';

  const handlePointerDown = (e) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const handleKeyDown = (e) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplit((s) => Math.max(0, s - step));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplit((s) => Math.min(100, s + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplit(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplit(100);
    }
  };

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="border-b border-suite-hairline bg-suite-surface/40 py-20 sm:py-28"
    >
      <div className="suite-container">
        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="space-y-4">
            <TimecodeLabel label="Look Lab" />
            <h2 className="suite-display text-4xl sm:text-6xl">
              Source to <em className="italic text-suite-accent">final grade</em>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex border border-suite-hairline bg-suite-surface">
              {[
                { label: beforeLabel, val: 100 },
                { label: '50 / 50', val: 50 },
                { label: afterLabel, val: 0 }
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSplit(preset.val)}
                  className="border-r border-suite-hairline px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-suite-muted transition-colors last:border-r-0 hover:text-suite-accent"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {items.length > 1 ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setIndex((i) => (i - 1 + items.length) % items.length);
                  }}
                  aria-label="Previous comparison"
                  className="inline-flex h-9 w-9 items-center justify-center border border-suite-hairline bg-suite-surface text-suite-text hover:border-suite-accent"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIndex((i) => (i + 1) % items.length);
                  }}
                  aria-label="Next comparison"
                  className="inline-flex h-9 w-9 items-center justify-center border border-suite-hairline bg-suite-surface text-suite-text hover:border-suite-accent"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {items.length > 1 ? (
          <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Look Lab comparisons">
            {items.map((item, idx) => (
              <button
                key={item._id || idx}
                type="button"
                role="tab"
                aria-selected={idx === index}
                onClick={() => setIndex(idx)}
                className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                  idx === index
                    ? 'border-suite-accent bg-suite-accent/15 text-suite-text'
                    : 'border-suite-hairline bg-suite-surface text-suite-muted hover:text-suite-text'
                }`}
              >
                {String(idx + 1).padStart(2, '0')} · {item.title}
              </button>
            ))}
          </div>
        ) : null}

        <div
          ref={frameRef}
          data-cursor="Drag"
          role="slider"
          tabIndex={0}
          aria-label={`Before and after grade comparison for ${active.title}. Use left and right arrow keys to wipe between ${beforeLabel} and ${afterLabel}.`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(split)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          className="relative aspect-scope w-full touch-none select-none overflow-hidden border border-suite-hairline bg-suite-bg focus-visible:outline-suite-accent"
        >
          {/* Underlying layer: Final Grade */}
          <div className="absolute inset-0">
            <MediaImage
              asset={active.afterImage}
              alt={`${active.title} — ${afterLabel}`}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Clipped layer: Source / Log */}
          <div
            className="absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          >
            <MediaImage
              asset={active.beforeImage}
              alt={`${active.title} — ${beforeLabel}`}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Corner labels */}
          <div className="pointer-events-none absolute top-4 left-4 border border-suite-hairline bg-suite-bg/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-suite-text">
            {beforeLabel}
          </div>
          <div className="pointer-events-none absolute top-4 right-4 border border-suite-accent/60 bg-suite-bg/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-suite-accent">
            {afterLabel}
          </div>

          {/* Draggable vertical divider + handle */}
          <div
            aria-hidden="true"
            style={{ left: `${split}%` }}
            className="pointer-events-none absolute inset-y-0 -translate-x-1/2"
          >
            <div className="h-full w-[1px] bg-suite-accent/90 shadow-[0_0_10px_rgba(201,149,74,0.65)]" />
            <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-suite-accent bg-suite-bg/90 text-suite-accent backdrop-blur-sm">
              <GripVertical className="h-4 w-4" />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4 border-t border-suite-hairline pt-4">
          <p className="font-display text-2xl font-light text-suite-text">{active.title}</p>
          <div className="flex items-center gap-4">
            {active.caption ? (
              <p className="max-w-xl text-sm text-suite-muted">{active.caption}</p>
            ) : null}
            <span className="font-mono text-[10px] tabular-nums uppercase tracking-[0.18em] text-suite-accent">
              {Math.round(split)}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
