import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, Check, FileText, Film, Image as ImageIcon, Search, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { apiRequest } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';

export default function MediaPickerModal({
  open,
  onClose,
  onSelect,
  typeFilter = 'all',
  title = 'Select Media Asset'
}) {
  const { addToast } = useAdmin();
  const queryClient = useQueryClient();
  const [filterType, setFilterType] = useState(typeFilter);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [capturingVideo, setCapturingVideo] = useState(null);
  const videoCaptureRef = useRef(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'media', filterType, search],
    queryFn: () => {
      const params = new URLSearchParams();
      if (filterType !== 'all') params.set('type', filterType);
      if (search.trim()) params.set('search', search.trim());
      return apiRequest(`/api/admin/media?${params.toString()}`);
    },
    enabled: open
  });

  if (!open) return null;

  const items = data?.items || [];

  const handleQuickUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const endpoint =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
          ? '/api/admin/media/pdf'
          : '/api/admin/media/image';
      const res = await apiRequest(endpoint, { method: 'POST', body: fd });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'media'] });
      addToast({ tone: 'accent', title: 'Uploaded', description: file.name });
      onSelect(res.asset);
      onClose();
    } catch (err) {
      addToast({ tone: 'error', title: 'Upload failed', description: err.message });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleCaptureFrame = async () => {
    const vid = videoCaptureRef.current;
    if (!vid || !vid.videoWidth) return;
    setUploading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = vid.videoWidth;
      canvas.height = vid.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
      const fd = new FormData();
      fd.append('file', blob, `${capturingVideo.originalName || 'frame'}-poster.jpg`);
      fd.append('alt', `${capturingVideo.originalName || 'Video'} captured poster frame`);

      const res = await apiRequest('/api/admin/media/image', { method: 'POST', body: fd });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'media'] });
      addToast({ tone: 'accent', title: 'Captured poster frame', description: res.asset.originalName });
      setCapturingVideo(null);
      if (typeFilter === 'all' || typeFilter === 'image') {
        onSelect(res.asset);
        onClose();
      }
    } catch (err) {
      addToast({ tone: 'error', title: 'Frame capture failed', description: err.message });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-suite-bg/90 p-4 backdrop-blur-md"
    >
      <div className="flex max-h-[88vh] w-full max-w-5xl flex-col border border-suite-hairline bg-suite-surface">
        <div className="flex items-center justify-between border-b border-suite-hairline px-5 py-4">
          <h2 className="font-display text-2xl text-suite-text">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="text-suite-muted hover:text-suite-text"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-suite-hairline px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {['all', 'image', 'video', 'pdf'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] ${
                  filterType === t
                    ? 'border-suite-accent bg-suite-accent/15 text-suite-text'
                    : 'border-suite-hairline text-suite-muted hover:text-suite-text'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-suite-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search media..."
                className="border border-suite-hairline bg-suite-bg py-1.5 pr-3 pl-8 text-xs text-suite-text focus:border-suite-accent focus:outline-none"
              />
            </div>

            {typeFilter !== 'video' ? (
              <label className="inline-flex cursor-pointer items-center gap-2 border border-suite-accent/70 bg-suite-accent/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-suite-text hover:bg-suite-accent/25">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'Uploading...' : 'Upload Image / PDF'}</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  disabled={uploading}
                  onChange={handleQuickUpload}
                  className="hidden"
                />
              </label>
            ) : null}
          </div>
        </div>

        {capturingVideo ? (
          <div className="space-y-3 border-b border-suite-hairline bg-suite-bg p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-suite-accent">
                Scrub &amp; Capture Poster Frame — {capturingVideo.originalName}
              </span>
              <button
                type="button"
                onClick={() => setCapturingVideo(null)}
                className="font-mono text-[10px] uppercase text-suite-muted hover:text-suite-text"
              >
                Cancel
              </button>
            </div>
            <video
              ref={videoCaptureRef}
              src={capturingVideo.publicUrl}
              controls
              crossOrigin="anonymous"
              className="max-h-64 w-full bg-black object-contain"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={handleCaptureFrame}
              className="inline-flex items-center gap-2 border border-suite-accent bg-suite-accent/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-text hover:bg-suite-accent/30"
            >
              <Camera className="h-4 w-4" />
              <span>{uploading ? 'Saving frame...' : 'Capture current frame as Poster'}</span>
            </button>
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto p-5">
          {isLoading ? (
            <p className="font-mono text-xs text-suite-muted">Loading media library...</p>
          ) : items.length === 0 ? (
            <p className="py-12 text-center text-sm text-suite-muted">
              No matching media assets found.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {items.map((asset) => (
                <div
                  key={asset._id}
                  className="flex flex-col border border-suite-hairline bg-suite-bg"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(asset);
                      onClose();
                    }}
                    className="group relative aspect-video w-full overflow-hidden bg-suite-raised text-left"
                  >
                    {asset.type === 'image' ? (
                      <img
                        src={asset.publicUrl}
                        alt={asset.alt || asset.originalName}
                        className="h-full w-full object-cover"
                      />
                    ) : asset.type === 'video' ? (
                      <div className="flex h-full flex-col items-center justify-center gap-1 text-suite-muted">
                        <Film className="h-6 w-6 text-suite-accent" />
                        <span className="font-mono text-[10px]">VIDEO</span>
                      </div>
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-1 text-suite-muted">
                        <FileText className="h-6 w-6 text-suite-accent" />
                        <span className="font-mono text-[10px]">PDF</span>
                      </div>
                    )}
                    <span className="absolute right-2 bottom-2 hidden items-center gap-1 bg-suite-accent px-2 py-0.5 font-mono text-[10px] text-suite-bg group-hover:inline-flex">
                      <Check className="h-3 w-3" /> Select
                    </span>
                  </button>
                  <div className="flex items-center justify-between gap-2 p-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-xs text-suite-text">
                        {asset.originalName || asset.filename}
                      </p>
                      <p className="font-mono text-[10px] text-suite-muted">
                        {asset.type === 'image' ? <ImageIcon className="mr-1 inline h-3 w-3" /> : null}
                        {(asset.sizeBytes / 1024).toFixed(0)} KB
                      </p>
                    </div>
                    {asset.type === 'video' && (typeFilter === 'image' || typeFilter === 'all') ? (
                      <button
                        type="button"
                        title="Capture frame as poster"
                        onClick={() => setCapturingVideo(asset)}
                        className="shrink-0 border border-suite-hairline p-1.5 text-suite-muted hover:border-suite-accent hover:text-suite-accent"
                      >
                        <Camera className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
