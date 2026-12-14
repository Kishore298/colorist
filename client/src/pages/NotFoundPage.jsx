import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import TimecodeLabel from '../components/TimecodeLabel.jsx';

export default function NotFoundPage() {
  return (
    <>
      <Helmet>
        <title>404 — Frame Not Found | Chittacang Vijayadas</title>
      </Helmet>
      <section className="suite-container flex min-h-[70vh] flex-col justify-center py-20">
        <div className="max-w-xl space-y-6">
          <TimecodeLabel index="404" timecode="00:00:00:00" label="Missing Reel" />
          <h1 className="suite-display text-5xl sm:text-7xl">
            Frame <em className="italic text-suite-accent">offline</em>
          </h1>
          <p className="text-base text-suite-muted">
            The requested timecode or page could not be located in this suite.
          </p>
          <Link
            to="/"
            className="inline-block border border-suite-hairline bg-suite-surface px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-text transition-colors hover:border-suite-accent"
          >
            Return to Suite
          </Link>
        </div>
      </section>
    </>
  );
}
