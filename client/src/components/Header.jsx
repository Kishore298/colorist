import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { prefersReducedMotion } from '../lib/media.js';
import { SUITE_EASE } from '../lib/tokens.js';
import RgbParadeMark from './RgbParadeMark.jsx';

const NAV_LINKS = [
  { to: '/', label: 'Suite', index: '01' },
  { to: '/work', label: 'Selected Work', index: '02' },
  { to: '/about', label: 'Profile & Toolkit', index: '03' },
  { to: '/contact', label: 'Enquire', index: '04' }
];

export default function Header({ settings }) {
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const menuBtnRef = useRef(null);
  const location = useLocation();
  const reduced = prefersReducedMotion();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      if (menuOpen) return;
      if (currentY > 120 && currentY > lastScrollY.current) {
        setHidden(true);
      } else {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const locationText = settings?.contact?.location || 'Chennai, India';
  const imdbUrl =
    settings?.socials?.find((s) => /imdb/i.test(s.platform))?.url ||
    'https://www.imdb.com/name/nm17608659/';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 border-b border-suite-hairline bg-suite-bg/85 backdrop-blur-md transition-transform duration-suite-fast ease-suite ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="suite-container flex h-16 items-center justify-between">
          <Link
            to="/"
            aria-label="Chittacang Vijayadas — Home"
            className="group inline-flex items-center gap-3 text-suite-text"
          >
            <span className="flex h-8 w-8 items-center justify-center border border-suite-hairline bg-suite-surface font-display text-lg tracking-wider transition-colors duration-300 group-hover:border-suite-accent">
              CV
            </span>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-suite-muted sm:inline">
              DI Grading Suite
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              to="/contact"
              className="border border-suite-accent/60 bg-suite-accent/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text transition-colors duration-300 hover:border-suite-accent hover:bg-suite-accent/20"
            >
              Enquire
            </Link>

            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="suite-nav-overlay"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text transition-colors duration-300 hover:border-suite-text/40"
            >
              <RgbParadeMark />
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="suite-nav-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={reduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.4, ease: SUITE_EASE }}
            className="fixed inset-0 z-30 flex flex-col justify-between bg-suite-bg/95 pt-24 pb-10 backdrop-blur-lg"
          >
            <nav className="suite-container flex flex-col gap-5 py-8" aria-label="Primary">
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={reduced ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0.01 : 0.55,
                    delay: reduced ? 0 : idx * 0.06,
                    ease: SUITE_EASE
                  }}
                >
                  <Link
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-baseline gap-5 border-b border-suite-hairline pb-4 transition-colors hover:border-suite-accent/50"
                  >
                    <span className="font-mono text-xs tracking-[0.2em] text-suite-muted">
                      {item.index}
                    </span>
                    <span className="font-display text-4xl font-light tracking-tight text-suite-text transition-colors group-hover:italic group-hover:text-suite-accent sm:text-6xl">
                      {item.label}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="suite-container flex flex-wrap items-center justify-between gap-4 border-t border-suite-hairline pt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-muted">
              <span>Chittacang Vijayadas — {locationText}</span>
              <a
                href={imdbUrl}
                target="_blank"
                rel="noreferrer"
                className="text-suite-text transition-colors hover:text-suite-accent"
              >
                IMDb
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
