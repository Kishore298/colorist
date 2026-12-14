import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import TimecodeLabel from '../components/TimecodeLabel.jsx';

export default function ContactCtaSection({ settings }) {
  const status = settings?.availability?.status || 'available';
  const statusText = settings?.availability?.text || 'Available for new projects';

  const dotColor =
    status === 'booked'
      ? 'bg-suite-paradeRed'
      : status === 'limited'
        ? 'bg-suite-accent'
        : 'bg-suite-paradeGreen';

  return (
    <section className="py-24 sm:py-32">
      <div className="suite-container space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <TimecodeLabel index="08" timecode="00:08:42:00" label="Booking & Enquiries" />
          <div className="inline-flex items-center gap-2.5 border border-suite-hairline bg-suite-surface px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text">
            <span className={`h-2 w-2 rounded-full ${dotColor}`} />
            <span>{statusText}</span>
          </div>
        </div>

        <h2 className="suite-display max-w-4xl text-5xl leading-[0.98] sm:text-7xl lg:text-8xl">
          Bring your reel into the <em className="italic text-suite-accent">grading suite</em>.
        </h2>

        <div className="flex flex-wrap items-center gap-5 pt-2">
          <Link
            to="/contact"
            className="inline-flex items-center gap-3 border border-suite-accent bg-suite-accent/15 px-7 py-4 font-mono text-xs uppercase tracking-[0.2em] text-suite-text transition-colors hover:bg-suite-accent/25"
          >
            <span>Enquire for a project</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-suite-muted">
            Chennai · Remote grading sessions available
          </span>
        </div>
      </div>
    </section>
  );
}
