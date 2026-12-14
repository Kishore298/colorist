import { FolderOpen, X } from 'lucide-react';
import { useState } from 'react';
import MediaPickerModal from './MediaPickerModal.jsx';

export default function MediaField({
  label,
  value,
  onChange,
  typeFilter = 'image',
  helper = ''
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-2">
      <label className="suite-micro-label block">{label}</label>
      <div className="flex items-center gap-3 border border-suite-hairline bg-suite-bg p-3">
        <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden border border-suite-hairline bg-suite-surface">
          {value?.publicUrl && value.type === 'image' ? (
            <img
              src={value.publicUrl}
              alt={value.alt || ''}
              className="h-full w-full object-cover"
            />
          ) : value?.publicUrl ? (
            <span className="font-mono text-[10px] uppercase text-suite-accent">
              {value.type}
            </span>
          ) : (
            <span className="font-mono text-[10px] text-suite-muted">None</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-suite-text">
            {value ? value.originalName || value.filename : 'No asset selected'}
          </p>
          {helper ? <p className="text-[11px] text-suite-muted">{helper}</p> : null}
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 border border-suite-hairline bg-suite-surface px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-suite-text hover:border-suite-accent"
        >
          <FolderOpen className="h-3.5 w-3.5" />
          <span>Choose</span>
        </button>

        {value ? (
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={`Clear ${label}`}
            className="border border-suite-hairline p-1.5 text-suite-muted hover:text-suite-paradeRed"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      <MediaPickerModal
        open={open}
        onClose={() => setOpen(false)}
        onSelect={onChange}
        typeFilter={typeFilter}
        title={`Choose ${label}`}
      />
    </div>
  );
}
