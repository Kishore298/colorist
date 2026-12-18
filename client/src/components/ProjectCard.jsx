import { Play } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MediaImage from './MediaImage.jsx';

export default function ProjectCard({
  project,
  aspectClass = 'aspect-[4/5]',
  variant = 'movie',
  indexNumber = null,
  className = '',
  priority = false
}) {
  const [hovered, setHovered] = useState(false);
  const videoRef = useRef(null);

  const videoUrl = project?.videoAsset?.publicUrl || '';
  const imageAsset = project?.poster || project?.heroStill || null;
  const hasImage = Boolean(imageAsset?.publicUrl);
  const canHoverVideo =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: fine)').matches &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const handlePointerEnter = () => {
    if (!videoUrl || !canHoverVideo) return;
    setHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handlePointerLeave = () => {
    if (!hovered) return;
    setHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const isAd = variant === 'ad';

  return (
    <Link
      to={`/work/${project.slug}`}
      data-cursor="View"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`group block ${className}`}
    >
      <div
        className={`relative w-full overflow-hidden border bg-suite-surface transition-colors duration-300 ${
          isAd
            ? 'border-suite-hairline group-hover:border-suite-accent/70'
            : 'border-suite-hairline'
        } ${aspectClass}`}
      >
        {hasImage ? (
          <div className="h-full w-full transition-[transform,filter] duration-suite-base ease-suite filter saturate-[0.82] contrast-[0.96] group-hover:scale-[1.03] group-hover:saturate-100 group-hover:contrast-100">
            <MediaImage
              asset={imageAsset}
              alt={`${project.title} — ${project.category}`}
              priority={priority}
              sizes={isAd ? '(max-width: 768px) 100vw, 33vw' : '(max-width: 768px) 100vw, 33vw'}
              fallbackLabel={project.title}
              className="h-full w-full object-cover"
            />
          </div>
        ) : videoUrl ? (
          <video
            src={videoUrl}
            muted
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        ) : (
          <MediaImage
            asset={null}
            alt={project.title}
            fallbackLabel={project.title}
            className="h-full w-full object-cover"
          />
        )}

        {/* Streamed preview video on hover when project has both image & video */}
        {hovered && videoUrl && hasImage ? (
          <video
            ref={videoRef}
            src={videoUrl}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
          />
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-suite-bg/85 to-transparent" />

        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
          <span className="border border-suite-hairline bg-suite-bg/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-suite-text backdrop-blur-sm">
            {isAd && indexNumber ? `${indexNumber} · ${project.category}` : project.category}
          </span>
          <div className="flex items-center gap-2">
            {videoUrl ? (
              <span className="inline-flex items-center gap-1 border border-suite-accent/60 bg-suite-bg/85 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-suite-accent">
                <Play className="h-2.5 w-2.5 fill-suite-accent" />
                <span>Clip</span>
              </span>
            ) : null}
            {project.language ? (
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-suite-muted">
                {project.language}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {isAd ? (
        <div className="mt-3 flex items-center justify-between gap-3 pt-1">
          <h3 className="font-sans text-lg font-medium tracking-tight text-suite-text transition-colors duration-300 group-hover:text-suite-accent">
            {project.title}
          </h3>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-suite-muted">
            {project.role || 'Colorist'}
          </span>
        </div>
      ) : (
        <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-suite-hairline pb-3">
          <h3 className="font-display text-2xl font-light text-suite-text transition-colors duration-300 group-hover:text-suite-accent sm:text-3xl">
            {project.title}
          </h3>
          <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-suite-muted">
            {project.role || 'DI Colorist'}
          </span>
        </div>
      )}
    </Link>
  );
}
