import { getImageSources } from '../lib/media.js';

export default function MediaImage({
  asset,
  alt = '',
  className = '',
  sizes = '100vw',
  priority = false,
  fallbackLabel = 'Still Placeholder'
}) {
  const { src, webpSrcSet, avifSrcSet } = getImageSources(asset);

  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel}
        className={`flex items-center justify-center bg-gradient-to-br from-suite-raised via-suite-surface to-suite-bg ${className}`}
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-suite-muted">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <picture className="block h-full w-full">
      {avifSrcSet ? <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} /> : null}
      {webpSrcSet ? <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} /> : null}
      <img
        src={src}
        alt={alt || asset.alt || ''}
        width={asset.width || undefined}
        height={asset.height || undefined}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={className}
      />
    </picture>
  );
}
