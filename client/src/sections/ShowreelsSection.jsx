import { useEffect, useRef, useState } from 'react';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { shouldAutoplayHeroVideo } from '../lib/media.js';

export default function ShowreelsSection({ showreels = [] }) {
  const [isMobile, setIsMobile] = useState(false);
  const videoRefs = useRef([]);
  const cardRefs = useRef([]);
  const ratiosRef = useRef(new Map());

  const validReels = showreels.filter((r) => r?.videoAsset?.publicUrl || r?.poster?.publicUrl);
  const allowAutoplay = shouldAutoplayHeroVideo();

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 767px), (pointer: coarse)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    if (!validReels.length || !allowAutoplay || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    ratiosRef.current.clear();

    const syncPlayback = () => {
      if (isMobile) {
        // Mobile: autoplay only the single video most prominently in view
        let bestIdx = -1;
        let bestRatio = 0.45;
        ratiosRef.current.forEach((ratio, idx) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestIdx = idx;
          }
        });

        videoRefs.current.forEach((vid, idx) => {
          if (!vid) return;
          if (idx === bestIdx) {
            vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        });
      } else {
        // Desktop: autoplay any showreel video currently in the viewport
        videoRefs.current.forEach((vid, idx) => {
          if (!vid) return;
          const ratio = ratiosRef.current.get(idx) || 0;
          if (ratio >= 0.2) {
            vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        });
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.getAttribute('data-reel-index'));
          if (Number.isInteger(idx)) {
            ratiosRef.current.set(idx, entry.isIntersecting ? entry.intersectionRatio : 0);
          }
        });
        syncPlayback();
      },
      { threshold: [0, 0.2, 0.45, 0.7, 0.9] }
    );

    cardRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      videoRefs.current.forEach((vid) => vid?.pause());
    };
  }, [validReels.length, isMobile, allowAutoplay]);

  if (!validReels.length) return null;

  return (
    <section className="border-b border-suite-hairline py-20 sm:py-24">
      <div className="suite-container">
        <div className="mb-12 space-y-4 border-b border-suite-hairline pb-8">
          <TimecodeLabel label="Showreels" />
          <h2 className="suite-display text-4xl sm:text-6xl">
            Graded <em className="italic text-suite-accent">showreels</em>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {validReels.map((reel, idx) => {
            const videoUrl = reel.videoAsset?.publicUrl || '';
            const posterUrl = reel.poster?.publicUrl || '';
            return (
              <div
                key={reel._id || idx}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                data-reel-index={idx}
                className="space-y-3"
              >
                <div className="relative aspect-video w-full overflow-hidden border border-suite-hairline bg-suite-surface">
                  {videoUrl ? (
                    <video
                      ref={(el) => {
                        videoRefs.current[idx] = el;
                      }}
                      src={videoUrl}
                      poster={posterUrl || undefined}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={posterUrl}
                      alt={reel.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <h3 className="font-display text-2xl font-light text-suite-text">
                  {reel.title}
                </h3>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
