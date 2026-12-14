import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import MediaImage from './MediaImage.jsx';

export default function LightboxModal({ images = [], activeIndex, onChangeIndex, onClose }) {
  const closeRef = useRef(null);
  const previousFocusRef = useRef(null);
  const isOpen = activeIndex !== null && activeIndex >= 0 && images[activeIndex];

  useEffect(() => {
    if (!isOpen) return undefined;
    previousFocusRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => closeRef.current?.focus(), 20);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        onChangeIndex((activeIndex + 1) % images.length);
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        onChangeIndex((activeIndex - 1 + images.length) % images.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, activeIndex, images.length, onChangeIndex, onClose]);

  if (!isOpen) return null;

  const current = images[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gallery lightbox"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-suite-bg/95 p-4 backdrop-blur-md sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-suite-muted">
          Still {String(activeIndex + 1).padStart(2, '0')} /{' '}
          {String(images.length).padStart(2, '0')}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:border-suite-accent"
        >
          <span>Close</span>
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative mx-auto flex max-h-[80vh] w-full max-w-6xl flex-1 items-center justify-center py-4">
        <MediaImage
          asset={current}
          alt={current.alt || `Still ${activeIndex + 1}`}
          priority
          className="max-h-[75vh] w-auto max-w-full border border-suite-hairline object-contain"
        />
      </div>

      {images.length > 1 ? (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + images.length) % images.length)}
            aria-label="Previous still"
            className="inline-flex h-10 w-10 items-center justify-center border border-suite-hairline bg-suite-surface text-suite-text hover:border-suite-accent"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % images.length)}
            aria-label="Next still"
            className="inline-flex h-10 w-10 items-center justify-center border border-suite-hairline bg-suite-surface text-suite-text hover:border-suite-accent"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div />
      )}
    </div>
  );
}
