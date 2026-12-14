export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isSaveDataEnabled() {
  if (typeof navigator === 'undefined') return false;
  return Boolean(navigator.connection && navigator.connection.saveData);
}

export function shouldAutoplayHeroVideo() {
  return !prefersReducedMotion() && !isSaveDataEnabled();
}

export function shouldPlayIntro(settings) {
  if (typeof window === 'undefined') return false;
  if (settings && settings.introEnabled === false) return false;
  if (sessionStorage.getItem('cv_intro_seen') === '1') return false;
  return true;
}

export function formatDurationTimecode(seconds = 0) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function getImageSources(asset) {
  if (!asset || !asset.publicUrl) {
    return { src: '', webpSrcSet: '', avifSrcSet: '' };
  }
  const variants = Array.isArray(asset.variants) ? asset.variants : [];
  const webp = variants
    .filter((v) => v.format === 'webp')
    .sort((a, b) => a.width - b.width)
    .map((v) => `${v.url} ${v.width}w`)
    .join(', ');
  const avif = variants
    .filter((v) => v.format === 'avif')
    .sort((a, b) => a.width - b.width)
    .map((v) => `${v.url} ${v.width}w`)
    .join(', ');

  return {
    src: asset.publicUrl,
    webpSrcSet: webp,
    avifSrcSet: avif
  };
}
