import { Play } from 'lucide-react';
import { useEffect, useRef } from 'react';
import MediaImage from '../components/MediaImage.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { shouldAutoplayHeroVideo } from '../lib/media.js';

export default function HeroSection({ settings, onOpenShowreel }) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  const heroVideoUrl = settings?.heroVideo?.publicUrl || '';
  const heroPoster = settings?.heroPoster || null;
  const allowAutoplay = Boolean(heroVideoUrl) && shouldAutoplayHeroVideo();
  const tagline =
    settings?.tagline ||
    'Senior DI Colorist — Theatrical Features, Classic Restorations & Series';

  useEffect(() => {
    const videoEl = videoRef.current;
    const sectionEl = sectionRef.current;
    if (!videoEl || !sectionEl || !allowAutoplay) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoEl.play().catch(() => {});
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [allowAutoplay]);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden border-b border-suite-hairline py-14 sm:py-20"
    >
      {/* Background calibrated still / muted loop */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {heroPoster ? (
          <MediaImage
            asset={heroPoster}
            alt="Calibrated grading suite frame"
            priority
            className="h-full w-full object-cover opacity-35"
          />
        ) : null}
        {allowAutoplay ? (
          <video
            ref={videoRef}
            src={heroVideoUrl}
            poster={heroPoster?.publicUrl || undefined}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-suite-bg via-suite-bg/65 to-suite-bg/85" />
      </div>

      <div className="suite-container relative z-10 flex flex-1 flex-col justify-between gap-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <TimecodeLabel index="01" timecode="00:00:00:00" label="Chennai · DI Suite" />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-suite-muted">
            {settings?.availability?.text || 'Available for new projects'}
          </span>
        </div>

        <div className="suite-grid items-end py-8 sm:py-14">
          <div className="col-span-4 space-y-6 sm:col-span-8 lg:col-span-9">
            <h1 className="suite-display text-5xl leading-[0.96] sm:text-7xl lg:text-[6.25rem]">
              Chittacang <em className="italic text-suite-accent">Vijayadas</em>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-suite-text/85 sm:text-xl">
              {tagline}
            </p>
          </div>

          <div className="col-span-4 flex flex-col items-start gap-4 sm:col-span-8 lg:col-span-3 lg:items-end">
            <button
              type="button"
              onClick={onOpenShowreel}
              data-cursor="Play"
              className="group inline-flex items-center gap-3 border border-suite-accent/70 bg-suite-bg/80 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-suite-text backdrop-blur-sm transition-colors duration-300 hover:border-suite-accent hover:bg-suite-accent/20"
            >
              <Play className="h-3.5 w-3.5 fill-suite-accent text-suite-accent transition-transform duration-300 group-hover:scale-110" />
              <span>Watch showreel</span>
            </button>
          </div>
        </div>

        {/* Waveform-shaped scroll cue */}
        <div className="flex items-end justify-between border-t border-suite-hairline pt-6">
          <a
            href="#selected-work"
            aria-label="Scroll to selected work"
            className="group inline-flex items-center gap-4 text-suite-muted transition-colors hover:text-suite-text"
          >
            <svg
              aria-hidden="true"
              width="72"
              height="18"
              viewBox="0 0 72 18"
              fill="none"
              className="text-suite-accent/80 transition-opacity group-hover:opacity-100"
            >
              {[4, 9, 14, 7, 16, 11, 5, 13, 8, 15, 6, 10].map((h, idx) => (
                <rect
                  key={idx}
                  x={idx * 6}
                  y={(18 - h) / 2}
                  width="2"
                  height={h}
                  fill="currentColor"
                  opacity={idx % 3 === 0 ? 0.9 : 0.45}
                />
              ))}
            </svg>
            <span className="font-mono text-[10px] uppercase tracking-[0.22em]">
              Scroll to explore
            </span>
          </a>

          <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-suite-muted sm:inline">
            ACES · DCI-P3 · Rec.709
          </span>
        </div>
      </div>
    </section>
  );
}
