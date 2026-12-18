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
        cardsRef.current.filter(Boolean).forEach((card) => {
          gsap.fromTo(
            card,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 90%',
                once: true
              }
            }
          );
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
            <TimecodeLabel label="Movies" />
            <h2 className="suite-display text-4xl sm:text-6xl">
              Theatrical <em className="italic text-suite-accent">feature</em> films
            </h2>
          </div>

          <Link
            to="/work?category=Feature"
            className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-text transition-colors hover:border-suite-accent"
          >
            <span>All filmography</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {projects.slice(0, 6).map((project, idx) => (
            <div
              key={project._id || project.slug}
              ref={(el) => {
                cardsRef.current[idx] = el;
              }}
              className="flex flex-col"
            >
              <ProjectCard
                project={project}
                variant="movie"
                aspectClass="aspect-[4/5]"
                priority={idx < 3}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
