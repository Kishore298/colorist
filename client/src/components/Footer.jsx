import { Link } from 'react-router-dom';
import RgbParadeMark from './RgbParadeMark.jsx';

export default function Footer({ settings }) {
  const location = settings?.contact?.location || 'Chennai, India';
  const email = settings?.contact?.email || 'chittacang81@gmail.com';
  const socials =
    settings?.socials?.length > 0
      ? settings.socials
      : [{ platform: 'IMDb', label: 'IMDb', url: 'https://www.imdb.com/name/nm17608659/' }];

  return (
    <footer className="border-t border-suite-hairline bg-suite-surface py-12">
      <div className="suite-container flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <RgbParadeMark />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-suite-muted">
              Calibrated Grading Suite
            </span>
          </div>
          <p className="font-display text-2xl font-light text-suite-text">
            Chittacang Vijayadas
          </p>
          <p className="text-sm text-suite-muted">
            Senior DI Colorist · {location} ·{' '}
            <a href={`mailto:${email}`} className="hover:text-suite-text">
              {email}
            </a>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-muted">
          <Link to="/work" className="transition-colors hover:text-suite-text">
            Work
          </Link>
          <Link to="/about" className="transition-colors hover:text-suite-text">
            About
          </Link>
          <Link to="/contact" className="transition-colors hover:text-suite-text">
            Contact
          </Link>
          {socials.map((item) => (
            <a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-suite-accent"
            >
              {item.label || item.platform}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
