import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import LightboxModal from '../components/LightboxModal.jsx';
import MediaImage from '../components/MediaImage.jsx';
import SeoHead from '../components/SeoHead.jsx';
import TimecodeLabel from '../components/TimecodeLabel.jsx';
import { useProjectDetail } from '../hooks/usePublicApi.js';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get('preview') === '1';
  const { data, isLoading, isError } = useProjectDetail(slug, isPreview);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  if (isLoading) {
    return (
      <div className="suite-container py-24 font-mono text-xs uppercase tracking-[0.2em] text-suite-muted">
        Loading reel...
      </div>
    );
  }

  if (isError || !data?.project) {
    return (
      <div className="suite-container py-24 space-y-6">
        <TimecodeLabel index="404" timecode="00:00:00:00" label="Project Missing" />
        <h1 className="suite-display text-4xl sm:text-6xl">Reel not found</h1>
        <Link
          to="/work"
          className="inline-block border border-suite-hairline px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:border-suite-accent"
        >
          Back to filmography
        </Link>
      </div>
    );
  }

  const { project, prevProject, nextProject } = data;
  const heroMedia = project.heroStill || project.poster;
  const gallery = Array.isArray(project.gallery) ? project.gallery : [];

  const metaRows = [
    { label: 'Role', value: project.role },
    { label: 'Category', value: project.category },
    { label: 'Language', value: project.language },
    { label: 'Year', value: project.year },
    { label: 'Director', value: project.director },
    { label: 'Cinematographer', value: project.cinematographer },
    { label: 'Studio', value: project.studio },
    { label: 'Deliverables', value: project.formatDeliverables }
  ].filter((row) => row.value !== null && row.value !== undefined && row.value !== '');

  const seoTitle =
    project.seo?.title || `${project.title} — ${project.role || 'DI Colorist'} | Chittacang Vijayadas`;
  const seoDesc =
    project.seo?.description ||
    project.synopsis ||
    `${project.title} (${project.category}) graded by Chittacang Vijayadas.`;

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDesc}
        path={`/work/${project.slug}`}
        ogImage={
          project.seo?.ogImage?.publicUrl ||
          project.heroStill?.publicUrl ||
          project.poster?.publicUrl ||
          ''
        }
      />

      <article>
        {/* Full-bleed hero frame (video if uploaded, else still image) */}
        <section className="relative border-b border-suite-hairline bg-suite-bg">
          <div className="relative aspect-scope max-h-[78vh] w-full overflow-hidden bg-suite-surface">
            {project.videoAsset?.publicUrl ? (
              <video
                src={project.videoAsset.publicUrl}
                poster={heroMedia?.publicUrl || undefined}
                controls
                preload="metadata"
                playsInline
                className="h-full w-full bg-black object-contain"
              />
            ) : (
              <MediaImage
                asset={heroMedia}
                alt={project.title}
                priority
                fallbackLabel={project.title}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="suite-container py-12 sm:py-16">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
              <Link
                to="/work"
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-muted transition-colors hover:text-suite-accent"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All work</span>
              </Link>
              <TimecodeLabel index="REEL" timecode="00:00:00:00" label={project.category} />
            </div>

            <h1 className="suite-display text-5xl sm:text-7xl">{project.title}</h1>
          </div>
        </section>

        {/* Monospace metadata & narrative */}
        <section className="suite-container suite-grid border-b border-suite-hairline py-14 sm:py-20 gap-y-12">
          <div className="col-span-4 space-y-4 sm:col-span-8 lg:col-span-5">
            <h2 className="suite-micro-label pb-2">Production Specifications</h2>
            <dl className="divide-y divide-suite-hairline border-y border-suite-hairline">
              {metaRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4 py-3 font-mono text-xs"
                >
                  <dt className="uppercase tracking-[0.18em] text-suite-muted">
                    {row.label}
                  </dt>
                  <dd className="text-right text-suite-text">{row.value}</dd>
                </div>
              ))}
            </dl>

            {(project.externalLinks?.imdb ||
              project.externalLinks?.youtube ||
              project.externalLinks?.other?.length > 0) && (
              <div className="flex flex-wrap gap-3 pt-4">
                {project.externalLinks?.imdb ? (
                  <a
                    href={project.externalLinks.imdb}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:border-suite-accent"
                  >
                    <span>IMDb</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
                {project.externalLinks?.youtube ? (
                  <a
                    href={project.externalLinks.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:border-suite-accent"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
                {project.externalLinks?.other?.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:border-suite-accent"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="col-span-4 space-y-10 sm:col-span-8 lg:col-span-7 lg:pl-8">
            {project.synopsis ? (
              <div className="space-y-3">
                <h2 className="suite-micro-label">Synopsis</h2>
                <p className="text-base leading-relaxed text-suite-text/90 sm:text-lg">
                  {project.synopsis}
                </p>
              </div>
            ) : null}

            {project.gradingNotes ? (
              <div className="space-y-3 border-t border-suite-hairline pt-8">
                <h2 className="suite-micro-label">Grading Notes</h2>
                <p className="text-base leading-relaxed text-suite-muted sm:text-lg">
                  {project.gradingNotes}
                </p>
              </div>
            ) : null}
          </div>
        </section>

        {/* Stills Gallery */}
        {gallery.length > 0 ? (
          <section className="suite-container border-b border-suite-hairline py-16 sm:py-24">
            <h2 className="suite-micro-label mb-8">Graded Stills</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {gallery.map((still, idx) => (
                <button
                  key={still._id || idx}
                  type="button"
                  data-cursor="View"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative aspect-scope overflow-hidden border border-suite-hairline bg-suite-surface text-left"
                >
                  <MediaImage
                    asset={still}
                    alt={still.alt || `${project.title} still ${idx + 1}`}
                    className="h-full w-full object-cover transition-transform duration-suite-base ease-suite group-hover:scale-[1.03]"
                  />
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {/* Prev / Next navigation */}
        <nav
          aria-label="Project navigation"
          className="suite-container grid grid-cols-1 divide-y divide-suite-hairline py-10 sm:grid-cols-2 sm:divide-x sm:divide-y-0"
        >
          <div className="pb-6 sm:pr-8 sm:pb-0">
            {prevProject ? (
              <Link to={`/work/${prevProject.slug}`} className="group block space-y-2">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-suite-muted">
                  <ArrowLeft className="h-3 w-3" />
                  <span>Previous</span>
                </span>
                <p className="font-display text-3xl font-light text-suite-text transition-colors group-hover:text-suite-accent">
                  {prevProject.title}
                </p>
              </Link>
            ) : null}
          </div>

          <div className="pt-6 sm:pl-8 sm:pt-0 sm:text-right">
            {nextProject ? (
              <Link to={`/work/${nextProject.slug}`} className="group block space-y-2">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-suite-muted">
                  <span>Next</span>
                  <ArrowRight className="h-3 w-3" />
                </span>
                <p className="font-display text-3xl font-light text-suite-text transition-colors group-hover:text-suite-accent">
                  {nextProject.title}
                </p>
              </Link>
            ) : null}
          </div>
        </nav>
      </article>

      <LightboxModal
        images={gallery}
        activeIndex={lightboxIdx}
        onChangeIndex={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
      />
    </>
  );
}
