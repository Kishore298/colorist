import { Download } from 'lucide-react';
import MediaImage from '../components/MediaImage.jsx';
import SeoHead from '../components/SeoHead.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { useAboutData } from '../hooks/usePublicApi.js';

export default function AboutPage() {
  const { data, isLoading } = useAboutData();
  const about = data?.about || null;
  const settings = data?.settings || null;
  const resumeUrl = settings?.resumePdf?.publicUrl || '';

  return (
    <>
      <SeoHead
        title="About & Toolkit | Chittacang Vijayadas — Tamil Film Colorist"
        description="Background, DI grading competencies, Baselight and DaVinci Resolve toolkit, and education of Senior DI Colorist Chittacang Vijayadas in Chennai."
        path="/about"
        ogImage={about?.portrait?.publicUrl || ''}
        includePersonSchema
      />

      <section className="suite-container py-16 sm:py-24">
        <div className="suite-grid items-start gap-y-12 border-b border-suite-hairline pb-16">
          <div className="col-span-4 space-y-6 sm:col-span-8 lg:col-span-7">
            <TimecodeLabel index="03" timecode="00:00:00:00" label="Colorist Profile" />
            <h1 className="suite-display text-5xl sm:text-7xl">
              Chittacang <em className="italic text-suite-accent">Vijayadas</em>
            </h1>
            <p className="text-lg leading-relaxed text-suite-text/90">
              {about?.bio ||
                (isLoading
                  ? 'Loading profile...'
                  : 'Senior DI Colorist based in Chennai, India.')}
            </p>

            {resumeUrl ? (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noreferrer"
                download
                className="inline-flex items-center gap-3 border border-suite-accent/70 bg-suite-accent/15 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-text transition-colors hover:bg-suite-accent/25"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Resume PDF</span>
              </a>
            ) : null}
          </div>

          <div className="col-span-4 sm:col-span-8 lg:col-span-5">
            <div className="aspect-[4/5] overflow-hidden border border-suite-hairline bg-suite-surface">
              <MediaImage
                asset={about?.portrait}
                alt="Chittacang Vijayadas"
                priority
                fallbackLabel="Portrait Placeholder"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="suite-grid gap-y-12 pt-16">
          <div className="col-span-4 space-y-5 sm:col-span-8 lg:col-span-6">
            <h2 className="suite-micro-label">Core Competencies</h2>
            <ul className="divide-y divide-suite-hairline border-y border-suite-hairline">
              {(about?.competencies || []).map((item) => (
                <li key={item} className="py-3.5 text-sm leading-relaxed text-suite-text/90">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-4 space-y-10 sm:col-span-8 lg:col-span-6 lg:pl-8">
            <div className="space-y-4">
              <h2 className="suite-micro-label">Suite Systems &amp; Tools</h2>
              <div className="flex flex-wrap gap-2.5">
                {(about?.tools || []).map((tool) => (
                  <span
                    key={tool}
                    className="border border-suite-hairline bg-suite-surface px-3.5 py-2 font-mono text-xs text-suite-text"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t border-suite-hairline pt-8">
              <h2 className="suite-micro-label">Education</h2>
              {(about?.education || []).map((edu, idx) => (
                <div key={idx} className="space-y-1">
                  <p className="font-display text-2xl font-light text-suite-text">
                    {edu.degree}
                  </p>
                  <p className="text-sm text-suite-muted">
                    {edu.institution}
                    {edu.location ? ` · ${edu.location}` : ''}
                    {edu.period ? ` · ${edu.period}` : ''}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-4 border-t border-suite-hairline pt-8">
              <h2 className="suite-micro-label">Languages</h2>
              <div className="grid grid-cols-2 gap-4">
                {(about?.languages || []).map((lang) => (
                  <div
                    key={lang.name}
                    className="border border-suite-hairline bg-suite-surface p-4"
                  >
                    <p className="font-display text-xl text-suite-text">{lang.name}</p>
                    {lang.level ? (
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-suite-muted">
                        {lang.level}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
