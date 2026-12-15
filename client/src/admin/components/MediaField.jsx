import { useQuery } from '@tanstack/react-query';
import { FolderInput, RefreshCw, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { apiRequest } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';
import ChunkedVideoUploader from './ChunkedVideoUploader.jsx';

export default function MediaField({
  label,
  value,
  onChange,
  typeFilter = 'image',
  helper = ''
}) {
  const { addToast } = useAdmin();
  const [uploading, setUploading] = useState(false);
  const [showIncoming, setShowIncoming] = useState(false);
  const [importingName, setImportingName] = useState('');

  const {
    data: incomingRes,
    refetch: refetchIncoming,
    isFetching: loadingIncoming
  } = useQuery({
    queryKey: ['admin', 'media', 'incoming', 'inline'],
    queryFn: () => apiRequest('/api/admin/media/incoming'),
    enabled: typeFilter === 'video' && showIncoming
  });

  const handleDirectUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const endpoint =
        typeFilter === 'pdf' ? '/api/admin/media/pdf' : '/api/admin/media/image';
      const res = await apiRequest(endpoint, { method: 'POST', body: fd });
      onChange(res.asset);
      addToast({ tone: 'accent', title: 'Uploaded', description: file.name });
    } catch (err) {
      addToast({ tone: 'error', title: 'Upload failed', description: err.message });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleImportIncoming = async (filename) => {
    setImportingName(filename);
    try {
      const res = await apiRequest('/api/admin/media/incoming/import', {
        method: 'POST',
        body: { filename }
      });
      onChange(res.asset);
      setShowIncoming(false);
      addToast({
        tone: 'accent',
        title: 'Imported video',
        description: res.warnings?.[0] || filename
      });
    } catch (err) {
      addToast({ tone: 'error', title: 'Import failed', description: err.message });
    } finally {
      setImportingName('');
    }
  };

  if (typeFilter === 'video') {
    const incomingVideos = (incomingRes?.files || []).filter((f) => f.type === 'video');
    return (
      <div className="space-y-3 border border-suite-hairline bg-suite-bg p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="suite-micro-label block">{label}</label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowIncoming((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-suite-hairline bg-suite-surface px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-suite-muted hover:text-suite-text"
            >
              <FolderInput className="h-3 w-3" />
              <span>{showIncoming ? 'Hide incoming' : 'Import from incoming'}</span>
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange(null)}
                aria-label={`Remove ${label}`}
                className="border border-suite-hairline p-1 text-suite-muted hover:text-suite-paradeRed"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {value?.publicUrl ? (
          <div className="space-y-2 border border-suite-hairline bg-suite-surface p-3">
            <video
              src={value.publicUrl}
              controls
              preload="metadata"
              className="max-h-40 w-full bg-black object-contain"
            />
            <p className="truncate font-mono text-[11px] text-suite-text">
              {value.originalName || value.filename}
              {value.duration ? ` · ${value.duration}s` : ''}
            </p>
          </div>
        ) : null}

        <ChunkedVideoUploader onUploaded={(asset) => onChange(asset)} />

        {showIncoming ? (
          <div className="space-y-2 border border-suite-hairline bg-suite-surface p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase text-suite-muted">
                Files in MEDIA_DIR/incoming
              </span>
              <button
                type="button"
                onClick={() => refetchIncoming()}
                className="text-suite-muted hover:text-suite-text"
              >
                <RefreshCw className={`h-3 w-3 ${loadingIncoming ? 'animate-spin' : ''}`} />
              </button>
            </div>
            {incomingVideos.length === 0 ? (
              <p className="text-xs text-suite-muted">No video files found in incoming folder.</p>
            ) : (
              <div className="space-y-1.5">
                {incomingVideos.map((f) => (
                  <div key={f.filename} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-suite-text">{f.filename}</span>
                    <button
                      type="button"
                      disabled={importingName === f.filename}
                      onClick={() => handleImportIncoming(f.filename)}
                      className="border border-suite-accent/70 px-2.5 py-1 font-mono text-[10px] uppercase text-suite-accent"
                    >
                      {importingName === f.filename ? '...' : 'Import'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    );
  }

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
            {value ? value.originalName || value.filename : 'No file uploaded'}
          </p>
          {helper ? <p className="text-[11px] text-suite-muted">{helper}</p> : null}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 border border-suite-accent/70 bg-suite-accent/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-suite-text hover:bg-suite-accent/25">
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? 'Uploading...' : value ? 'Replace' : 'Upload'}</span>
          <input
            type="file"
            accept={typeFilter === 'pdf' ? '.pdf,application/pdf' : '.jpg,.jpeg,.png,.webp,.avif,image/*'}
            disabled={uploading}
            onChange={handleDirectUpload}
            className="hidden"
          />
        </label>

        {value ? (
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={`Remove ${label}`}
            className="border border-suite-hairline p-1.5 text-suite-muted hover:text-suite-paradeRed"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
