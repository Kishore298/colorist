import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import TimecodeLabel from '../components/TimecodeLabel.jsx';

export default function TestimonialsSection({ testimonials = [] }) {
  const [index, setIndex] = useState(0);

  if (!testimonials.length) return null;

  const item = testimonials[index] || testimonials[0];

  return (
    <section className="border-b border-suite-hairline bg-suite-surface/30 py-20 sm:py-28">
      <div className="suite-container max-w-4xl space-y-8">
        <div className="flex items-center justify-between gap-4">
          <TimecodeLabel index="07" timecode="00:07:15:00" label="Collaborators" />
          {testimonials.length > 1 ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + testimonials.length) % testimonials.length)}
                aria-label="Previous quote"
                className="inline-flex h-9 w-9 items-center justify-center border border-suite-hairline bg-suite-surface text-suite-text hover:border-suite-accent"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % testimonials.length)}
                aria-label="Next quote"
                className="inline-flex h-9 w-9 items-center justify-center border border-suite-hairline bg-suite-surface text-suite-text hover:border-suite-accent"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>

        <blockquote className="font-display text-3xl font-light leading-snug text-suite-text sm:text-4xl">
          “{item.quote}”
        </blockquote>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-suite-muted">
          <span className="text-suite-text">{item.name}</span>
          {item.role ? <span>· {item.role}</span> : null}
          {item.project ? <span className="text-suite-accent">· {item.project}</span> : null}
        </div>
      </div>
    </section>
  );
}
