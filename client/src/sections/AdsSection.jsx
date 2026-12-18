import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';

export default function AdsSection({ projects = [] }) {
  if (!projects.length) return null;

  return (
    <section className="border-b border-suite-hairline bg-suite-surface/45 py-20 sm:py-24">
      <div className="suite-container">
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-suite-hairline pb-8 sm:flex-row sm:items-end">
          <div className="space-y-4">
            <TimecodeLabel label="Ads & Commercials" />
            <h2 className="suite-display text-4xl sm:text-6xl">
              Brand <em className="italic text-suite-accent">campaigns</em> &amp; spots
            </h2>
          </div>

          <Link
            to="/work?category=Commercial"
            className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-bg px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-text transition-colors hover:border-suite-accent"
          >
            <span>View all commercials</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, idx) => (
            <div
              key={project._id || project.slug}
              className="border border-suite-hairline bg-suite-bg/70 p-3.5 transition-colors hover:border-suite-accent/40"
            >
              <ProjectCard
                project={project}
                variant="ad"
                aspectClass="aspect-video"
                indexNumber={String(idx + 1).padStart(2, '0')}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
