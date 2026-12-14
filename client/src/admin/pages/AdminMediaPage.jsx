import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FileText, Film, FolderInput, RefreshCw, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { apiRequest } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';
import ChunkedVideoUploader from '../components/ChunkedVideoUploader.jsx';

function formatBytes(bytes = 0) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminMediaPage() {
  const { addToast } = useAdmin();
  const queryClient = useQueryClient();
  const [type, setType] = useState('all');
  const [search, setSearch] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [importingFile, setImportingFile] = useState('');

  const { data: mediaRes, isLoading } = useQuery({
    queryKey: ['admin', 'media', type, search],
    queryFn: () => {
      const p = new URLSearchParams();
      if (type !== 'all') p.set('type', type);
      if (search.trim()) p.set('search', search.trim());
      return apiRequest(`/api/admin/media?${p.toString()}`);
    }
  });

  const {
    data: incomingRes,
    refetch: refetchIncoming,
    isFetching: loadingIncoming
  } = useQuery({
    queryKey: ['admin', 'media', 'incoming'],
    queryFn: () => apiRequest('/api/admin/media/incoming')
  });

  const refreshMedia = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'media'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
  };

  const handleImageOrPdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      await apiRequest(isPdf ? '/api/admin/media/pdf' : '/api/admin/media/image', {
        method: 'POST',
        body: fd
      });
      refreshMedia();
      addToast({ tone: 'accent', title: 'Uploaded', description: file.name });
    } catch (err) {
      addToast({ tone: 'error', title: 'Upload failed', description: err.message });
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleImportIncoming = async (filename) => {
    setImportingFile(filename);
    try {
      const res = await apiRequest('/api/admin/media/incoming/import', {
        method: 'POST',
        body: { filename }
      });
      refreshMedia();
      refetchIncoming();
      addToast({
        tone: 'accent',
        title: 'Imported from incoming folder',
        description: res.warnings?.length ? res.warnings[0] : filename
      });
    } catch (err) {
      addToast({ tone: 'error', title: 'Import failed', description: err.message });
    } finally {
      setImportingFile('');
    }
  };

  const handleDelete = async (asset) => {
    if (!window.confirm(`Delete "${asset.originalName || asset.filename}"?`)) return;
    try {
      await apiRequest(`/api/admin/media/${asset._id}`, { method: 'DELETE' });
      refreshMedia();
      addToast({ title: 'Asset deleted' });
    } catch (err) {
      addToast({ tone: 'error', title: 'Delete blocked', description: err.message });
    }
  };

  const handleUpdateAlt = async (asset, alt) => {
    await apiRequest(`/api/admin/media/${asset._id}`, {
      method: 'PATCH',
      body: { alt }
    });
    refreshMedia();
    addToast({ title: 'Alt text updated' });
  };

  const items = mediaRes?.items || [];
  const incomingFiles = incomingRes?.files || [];

  return (
    <div className="space-y-8">
      <div className="border-b border-suite-hairline pb-5">
        <p className="suite-micro-label">Assets &amp; Uploads</p>
        <h1 className="font-display text-4xl font-light text-suite-text">
          Media Library
        </h1>
      </div>

      {/* Uploaders & Incoming Folder */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 border border-suite-hairline bg-suite-surface p-5">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-accent">
            <Upload className="h-4 w-4" />
            <span>Image &amp; Resume PDF Upload</span>
          </div>
          <p className="text-xs text-suite-muted">
            Images generate responsive WebP/AVIF variants automatically when sharp is enabled.
          </p>
          <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-suite-hairline bg-suite-bg px-4 py-6 text-xs text-suite-muted hover:border-suite-accent hover:text-suite-text">
            <Upload className="h-4 w-4" />
            <span>{uploadingImage ? 'Uploading...' : 'Select Image or PDF (max 25 MB)'}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.avif,.pdf"
              disabled={uploadingImage}
              onChange={handleImageOrPdfUpload}
              className="hidden"
            />
          </label>
        </div>

        <ChunkedVideoUploader onUploaded={refreshMedia} />

        <div className="space-y-3 border border-suite-hairline bg-suite-surface p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-accent">
              <FolderInput className="h-4 w-4" />
              <span>Import Incoming Folder</span>
            </span>
            <button
              type="button"
              onClick={() => refetchIncoming()}
              className="text-suite-muted hover:text-suite-text"
              title="Refresh incoming folder"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingIncoming ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <p className="text-[11px] text-suite-muted">
            Upload large files via FTP / cPanel into <code className="text-suite-text">MEDIA_DIR/incoming</code>, then import them here.
          </p>
          {incomingFiles.length === 0 ? (
            <p className="border border-suite-hairline bg-suite-bg p-3 text-xs text-suite-muted">
              Incoming folder is empty.
            </p>
          ) : (
            <div className="max-h-40 space-y-2 overflow-y-auto">
              {incomingFiles.map((f) => (
                <div
                  key={f.filename}
                  className="flex items-center justify-between gap-2 border border-suite-hairline bg-suite-bg p-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs text-suite-text">{f.filename}</p>
                    <p className="font-mono text-[10px] text-suite-muted">
                      {f.type} · {formatBytes(f.sizeBytes)}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={importingFile === f.filename}
                    onClick={() => handleImportIncoming(f.filename)}
                    className="shrink-0 border border-suite-accent/70 px-2.5 py-1 font-mono text-[10px] uppercase text-suite-accent hover:bg-suite-accent/15"
                  >
                    {importingFile === f.filename ? '...' : 'Import'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {['all', 'image', 'video', 'pdf'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] ${
                type === t
                  ? 'border-suite-accent bg-suite-accent/15 text-suite-text'
                  : 'border-suite-hairline text-suite-muted'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search filename or alt..."
          className="w-64 border border-suite-hairline bg-suite-surface px-3 py-1.5 text-xs text-suite-text"
        />
      </div>

      {/* Media Grid */}
      {isLoading ? (
        <p className="font-mono text-xs text-suite-muted">Loading media...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((asset) => (
            <div
              key={asset._id}
              className="flex flex-col border border-suite-hairline bg-suite-surface"
            >
              <div className="relative aspect-video bg-suite-bg">
                {asset.type === 'image' ? (
                  <img
                    src={asset.publicUrl}
                    alt={asset.alt || ''}
                    className="h-full w-full object-cover"
                  />
                ) : asset.type === 'video' ? (
                  <div className="flex h-full flex-col items-center justify-center gap-1">
                    <Film className="h-6 w-6 text-suite-accent" />
                    <span className="font-mono text-[10px] text-suite-muted">
                      {asset.duration ? `${asset.duration}s` : 'VIDEO'}
                    </span>
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1">
                    <FileText className="h-6 w-6 text-suite-accent" />
                    <span className="font-mono text-[10px] text-suite-muted">PDF</span>
                  </div>
                )}
              </div>

              <div className="space-y-2 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-xs font-medium text-suite-text">
                    {asset.originalName || asset.filename}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset)}
                    aria-label="Delete asset"
                    className="shrink-0 text-suite-muted hover:text-suite-paradeRed"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="font-mono text-[10px] text-suite-muted">
                  {formatBytes(asset.sizeBytes)}
                  {asset.width && asset.height ? ` · ${asset.width}×${asset.height}` : ''}
                </p>
                <input
                  type="text"
                  defaultValue={asset.alt || ''}
                  placeholder="Alt text..."
                  onBlur={(e) => {
                    if (e.target.value !== (asset.alt || '')) {
                      handleUpdateAlt(asset, e.target.value);
                    }
                  }}
                  className="w-full border border-suite-hairline bg-suite-bg px-2 py-1 text-[11px] text-suite-text"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
