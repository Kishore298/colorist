import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MediaImage from './MediaImage.jsx';

export default function ProjectCard({
  project,
  aspectClass = 'aspect-[4/5]',
  className = '',
  priority = false
}) {
  const [hovered, setHovered] = useState(false);
  const videoRef = useRef(null);

  const previewUrl = project?.previewClip?.publicUrl || '';
  const canHoverPreview =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: fine)').matches &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const handlePointerEnter = () => {
    if (!canHoverPreview) return;
    setHovered(true);
    if (previewUrl && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handlePointerLeave = () => {
    setHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <Link
      to={`/work/${project.slug}`}
      data-cursor="View"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`group block ${className}`}
    >
      <div
        className={`relative w-full overflow-hidden border border-suite-hairline bg-suite-surface ${aspectClass}`}
      >
        <div className="h-full w-full transition-[transform,filter] duration-suite-base ease-suite filter saturate-[0.78] contrast-[0.96] group-hover:scale-[1.03] group-hover:saturate-100 group-hover:contrast-100">
          <MediaImage
            asset={project.poster || project.heroStill}
            alt={`${project.title} — ${project.category}`}
            priority={priority}
            sizes="(max-width: 768px) 100vw, 50vw"
            fallbackLabel={project.title}
            className="h-full w-full object-cover"
          />
        </div>

        {hovered && previewUrl ? (
          <video
            ref={videoRef}
            src={previewUrl}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-100 transition-opacity duration-500"
          />
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-suite-bg/85 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="border border-suite-hairline bg-suite-bg/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-suite-text backdrop-blur-sm">
            {project.category}
          </span>
          {project.language ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-suite-muted">
              {project.language}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-suite-hairline pb-3">
        <h3 className="font-display text-2xl font-light text-suite-text transition-colors duration-300 group-hover:text-suite-accent sm:text-3xl">
          {project.title}
        </h3>
        <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-suite-muted">
          {project.role || 'DI Colorist'}
        </span>
      </div>
    </Link>
  );
}
