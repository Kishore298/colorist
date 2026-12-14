import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { loadGsapWithScrollTrigger } from '../lib/gsap.js';
import { prefersReducedMotion } from '../lib/media.js';

export default function SelectedWorkSection({ projects = [] }) {
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    if (!projects.length || prefersReducedMotion() || !sectionRef.current) return undefined;

    let ctx = null;
    let cancelled = false;

    loadGsapWithScrollTrigger().then(({ gsap }) => {
      if (cancelled || !sectionRef.current) return;
      ctx = gsap.context(() => {
        cardsRef.current.filter(Boolean).forEach((card, idx) => {
          gsap.fromTo(
            card,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                once: true
              }
            }
          );

          // Parallax-lite drift on staggered right-column cards
          if (idx % 3 !== 0) {
            gsap.to(card, {
              yPercent: -4,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true
              }
            });
          }
        });
      }, sectionRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [projects.length]);

  if (!projects.length) return null;

  return (
    <section
      ref={sectionRef}
      id="selected-work"
      className="border-b border-suite-hairline py-20 sm:py-28"
    >
      <div className="suite-container">
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-suite-hairline pb-8 sm:flex-row sm:items-end">
          <div className="space-y-4">
            <TimecodeLabel index="02" timecode="00:01:12:08" label="Selected Work" />
            <h2 className="suite-display text-4xl sm:text-6xl">
              Theatrical &amp; <em className="italic text-suite-accent">restoration</em> reels
            </h2>
          </div>

          <Link
            to="/work"
            className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-text transition-colors hover:border-suite-accent"
          >
            <span>Full filmography</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="suite-grid gap-y-14">
          {projects.slice(0, 6).map((project, idx) => {
            const isWide = idx % 3 === 0;
            return (
              <div
                key={project._id || project.slug}
                ref={(el) => {
                  cardsRef.current[idx] = el;
                }}
                className={
                  isWide
                    ? 'col-span-4 sm:col-span-8 lg:col-span-7'
                    : 'col-span-4 sm:col-span-4 lg:col-span-5 lg:mt-16'
                }
              >
                <ProjectCard
                  project={project}
                  aspectClass={isWide ? 'aspect-scope' : 'aspect-[4/5]'}
                  priority={idx < 2}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
