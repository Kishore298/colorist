import { X } from 'lucide-react';
import { useEffect } from 'react';

export default function AdminModal({
  open,
  title,
  onClose,
  onSubmit,
  submitLabel = 'Save',
  submitting = false,
  maxWidthClass = 'max-w-2xl',
  headerExtra = null,
  children
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-suite-bg/90 p-4 backdrop-blur-md sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={onSubmit}
        className={`flex max-h-[88vh] w-full flex-col border border-suite-hairline bg-suite-surface shadow-2xl ${maxWidthClass}`}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-suite-hairline px-6 py-4">
          <h2 className="font-display text-2xl font-light text-suite-text">{title}</h2>
          <div className="flex items-center gap-3">
            {headerExtra}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="text-suite-muted transition-colors hover:text-suite-text"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">{children}</div>

        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-suite-hairline bg-suite-surface px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="border border-suite-hairline px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-suite-muted hover:text-suite-text"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="border border-suite-accent bg-suite-accent/20 px-6 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:bg-suite-accent/30 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
