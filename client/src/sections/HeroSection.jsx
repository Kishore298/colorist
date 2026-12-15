import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MediaImage from '../components/MediaImage.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { shouldAutoplayHeroVideo } from '../lib/media.js';

export default function HeroSection({ settings }) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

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
      className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden border-b border-suite-hairline pt-8 pb-8 sm:pt-10 sm:pb-10"
    >
      {/* Background calibrated video or poster fallback */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {allowAutoplay ? (
          <video
            ref={videoRef}
            src={heroVideoUrl}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            aria-hidden="true"
            onLoadedData={() => setVideoReady(true)}
            onPlaying={() => setVideoReady(true)}
            className={`h-full w-full object-cover transition-opacity duration-300 ease-out ${
              videoReady ? 'opacity-90' : 'opacity-0'
            }`}
          />
        ) : heroPoster ? (
          <MediaImage
            asset={heroPoster}
            alt="Calibrated grading suite frame"
            priority
            className="h-full w-full object-cover opacity-80"
          />
        ) : null}

        {/* Bottom-weighted editorial scrim keeps center/upper footage clear */}
        <div className="absolute inset-0 bg-gradient-to-t from-suite-bg/90 via-suite-bg/25 to-suite-bg/40" />
      </div>

      <div className="suite-container relative z-10 flex flex-1 flex-col justify-between">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <TimecodeLabel label="Chennai · DI Grading Suite" />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-suite-text/85 drop-shadow">
            {settings?.availability?.text || 'Available for new projects'}
          </span>
        </div>

        {/* Lower editorial title & CTA lockup so center footage breathes */}
        <div className="mt-auto space-y-8 pt-24 sm:pt-32">
          <div className="max-w-3xl space-y-5">
            <h1 className="suite-display text-5xl leading-[0.95] drop-shadow-[0_4px_24px_rgba(8,8,10,0.85)] sm:text-7xl lg:text-[6rem]">
              Chittacang <em className="italic text-suite-accent">Vijayadas</em>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-suite-text/90 drop-shadow-[0_2px_14px_rgba(8,8,10,0.85)] sm:text-lg">
              {tagline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/work"
                className="inline-flex items-center gap-2.5 border border-suite-accent bg-suite-bg/80 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-suite-text backdrop-blur-sm transition-colors duration-300 hover:bg-suite-accent/25"
              >
                <span>Explore work</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-suite-accent" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-bg/65 px-5 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-suite-text/90 backdrop-blur-sm transition-colors duration-300 hover:border-suite-text/45 hover:text-suite-text"
              >
                <span>Book a session</span>
              </Link>
            </div>
          </div>

          {/* Waveform-shaped scroll cue */}
          <div className="flex items-end justify-between border-t border-suite-hairline pt-5">
            <a
              href="#selected-work"
              aria-label="Scroll to selected work"
              className="group inline-flex items-center gap-4 text-suite-text/80 transition-colors hover:text-suite-text"
            >
              <svg
                aria-hidden="true"
                width="72"
                height="18"
                viewBox="0 0 72 18"
                fill="none"
                className="text-suite-accent transition-opacity group-hover:opacity-100"
              >
                {[4, 9, 14, 7, 16, 11, 5, 13, 8, 15, 6, 10].map((h, idx) => (
                  <rect
                    key={idx}
                    x={idx * 6}
                    y={(18 - h) / 2}
                    width="2"
                    height={h}
                    fill="currentColor"
                    opacity={idx % 3 === 0 ? 0.95 : 0.55}
                  />
                ))}
              </svg>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em]">
                Scroll to explore
              </span>
            </a>

            <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-suite-text/75 sm:inline">
              ACES · DCI-P3 · Rec.709
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
