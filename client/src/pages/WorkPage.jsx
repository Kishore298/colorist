import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard.jsx';
import SeoHead from '../components/SeoHead.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { useProjects } from '../hooks/usePublicApi.js';
import { prefersReducedMotion } from '../lib/media.js';
import { SUITE_EASE } from '../lib/tokens.js';

const CATEGORIES = [
  'All',
  'Feature',
  'Restoration',
  'Web Series',
  'Music Video',
  'Commercial',
  'Short'
];

const LANGUAGES = ['All', 'Tamil', 'Telugu', 'Malayalam', 'Other'];

export default function WorkPage() {
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('category');
  const [category, setCategory] = useState(
    initialCat && CATEGORIES.includes(initialCat) ? initialCat : 'All'
  );
  const [language, setLanguage] = useState('All');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setCategory(paramCat);
    }
  }, [searchParams]);
  const { data, isLoading } = useProjects({ category, language });

  const projects = data?.projects || [];
  const reduced = prefersReducedMotion();

  return (
    <>
      <SeoHead
        title="Work & Filmography | Chittacang Vijayadas — DI Colorist Chennai"
        description="Tamil, Telugu, and Malayalam feature films, classic film restorations, web series, and music videos graded by Senior DI Colorist Chittacang Vijayadas."
        path="/work"
      />

      <section className="suite-container py-16 sm:py-24">
        <div className="space-y-6 border-b border-suite-hairline pb-10">
          <TimecodeLabel index="02" timecode="00:01:00:00" label="Work Index" />
          <h1 className="suite-display text-5xl sm:text-7xl">
            Selected <em className="italic text-suite-accent">filmography</em>
          </h1>

          <div className="flex flex-col gap-5 pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={active}
                    className={`border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ${
                      active
                        ? 'border-suite-accent bg-suite-accent/15 text-suite-text'
                        : 'border-suite-hairline bg-suite-surface text-suite-muted hover:border-suite-text/30 hover:text-suite-text'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by language">
              {LANGUAGES.map((lang) => {
                const active = language === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    aria-pressed={active}
                    className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                      active
                        ? 'border-suite-text bg-suite-text text-suite-bg'
                        : 'border-suite-hairline bg-transparent text-suite-muted hover:border-suite-text/30 hover:text-suite-text'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 font-mono text-xs uppercase tracking-[0.2em] text-suite-muted">
            Loading reels...
          </div>
        ) : projects.length === 0 ? (
          <div className="border-b border-suite-hairline py-20 text-center">
            <p className="font-display text-3xl font-light text-suite-text">
              No reels match those filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setLanguage('All');
              }}
              className="mt-5 border border-suite-hairline px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-accent hover:border-suite-accent"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <motion.div
            layout={!reduced}
            className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {projects.map((project, idx) => (
                <motion.div
                  key={project._id || project.slug}
                  layout={!reduced}
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, scale: 0.98 }}
                  transition={{ duration: reduced ? 0.01 : 0.45, ease: SUITE_EASE }}
                >
                  <ProjectCard project={project} priority={idx < 3} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </>
  );
}
