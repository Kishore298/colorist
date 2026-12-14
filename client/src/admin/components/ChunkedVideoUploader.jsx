import { Upload, Video } from 'lucide-react';
import { useState } from 'react';
import { apiRequest } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';

const CHUNK_SIZE = 8 * 1024 * 1024; // 8 MB

function probeVideoMetadata(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const vid = document.createElement('video');
    vid.preload = 'metadata';
    vid.onloadedmetadata = () => {
      const meta = {
        duration: Number.isFinite(vid.duration) ? Number(vid.duration.toFixed(2)) : null,
        width: vid.videoWidth || null,
        height: vid.videoHeight || null
      };
      URL.revokeObjectURL(url);
      resolve(meta);
    };
    vid.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ duration: null, width: null, height: null });
    };
    vid.src = url;
  });
}

export default function ChunkedVideoUploader({ onUploaded }) {
  const { addToast } = useAdmin();
  const [alt, setAlt] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [warnings, setWarnings] = useState([]);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setWarnings([]);
    setStatusText('Reading video metadata...');

    const fingerprint = `cv_upload_${file.name}_${file.size}_${file.lastModified}`;
    try {
      const meta = await probeVideoMetadata(file);
      const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));

      let uploadId = localStorage.getItem(fingerprint);
      let receivedSet = new Set();

      if (uploadId) {
        try {
          const st = await apiRequest(`/api/admin/media/video/status/${uploadId}`);
          receivedSet = new Set(st.receivedChunks || []);
          setStatusText(
            `Resuming upload (${receivedSet.size}/${totalChunks} chunks already saved)...`
          );
        } catch {
          uploadId = null;
          localStorage.removeItem(fingerprint);
        }
      }

      if (!uploadId) {
        const initRes = await apiRequest('/api/admin/media/video/init', {
          method: 'POST',
          body: {
            filename: file.name,
            totalSize: file.size,
            totalChunks,
            mime: file.type || 'video/mp4',
            duration: meta.duration,
            width: meta.width,
            height: meta.height,
            alt
          }
        });
        uploadId = initRes.uploadId;
        localStorage.setItem(fingerprint, uploadId);
      }

      for (let i = 0; i < totalChunks; i += 1) {
        if (receivedSet.has(i)) {
          setProgress(Math.round(((i + 1) / totalChunks) * 100));
          continue;
        }

        const start = i * CHUNK_SIZE;
        const end = Math.min(file.size, start + CHUNK_SIZE);
        const blob = file.slice(start, end);

        let sent = false;
        let lastErr = null;
        for (let attempt = 1; attempt <= 3 && !sent; attempt += 1) {
          try {
            setStatusText(`Uploading chunk ${i + 1} of ${totalChunks} (attempt ${attempt})...`);
            const fd = new FormData();
            fd.append('uploadId', uploadId);
            fd.append('chunkIndex', String(i));
            fd.append('chunk', blob, `${file.name}.part`);
            await apiRequest('/api/admin/media/video/chunk', {
              method: 'POST',
              body: fd
            });
            sent = true;
          } catch (err) {
            lastErr = err;
            await new Promise((r) => setTimeout(r, attempt * 800));
          }
        }

        if (!sent) {
          throw lastErr || new Error(`Chunk ${i + 1} failed after 3 attempts`);
        }

        setProgress(Math.round(((i + 1) / totalChunks) * 100));
      }

      setStatusText('Assembling video on server...');
      const completeRes = await apiRequest('/api/admin/media/video/complete', {
        method: 'POST',
        body: {
          uploadId,
          alt,
          duration: meta.duration,
          width: meta.width,
          height: meta.height
        }
      });

      localStorage.removeItem(fingerprint);
      setWarnings(completeRes.warnings || []);
      setStatusText(
        `Uploaded (${(completeRes.asset.sizeBytes / (1024 * 1024)).toFixed(2)} MB${
          completeRes.asset.duration ? ` · ${completeRes.asset.duration}s` : ''
        })`
      );
      setAlt('');
      addToast({ tone: 'accent', title: 'Video uploaded', description: file.name });
      onUploaded?.(completeRes.asset);
    } catch (err) {
      setStatusText(`Paused / Error: ${err.message}. Re-select the same file to resume.`);
      addToast({ tone: 'error', title: 'Video upload interrupted', description: err.message });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4 border border-suite-hairline bg-suite-bg p-5">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-accent">
        <Video className="h-4 w-4" />
        <span>Resumable Chunked Video Upload (8 MB chunks)</span>
      </div>

      <input
        type="text"
        value={alt}
        onChange={(e) => setAlt(e.target.value)}
        placeholder="Optional label / alt description"
        className="w-full border border-suite-hairline bg-suite-surface px-3 py-2 text-xs text-suite-text placeholder:text-suite-muted focus:border-suite-accent focus:outline-none"
      />

      <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-suite-hairline bg-suite-surface px-4 py-5 text-xs text-suite-muted transition-colors hover:border-suite-accent hover:text-suite-text">
        <Upload className="h-4 w-4" />
        <span>{uploading ? 'Uploading...' : 'Select .mp4 or .webm video'}</span>
        <input
          type="file"
          accept=".mp4,.webm,video/mp4,video/webm"
          disabled={uploading}
          onChange={handleFile}
          className="hidden"
        />
      </label>

      {uploading || progress > 0 ? (
        <div className="space-y-1.5">
          <div className="h-1.5 w-full bg-suite-surface">
            <div
              className="h-full bg-suite-accent transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="font-mono text-[10px] text-suite-muted">
            {progress}% — {statusText}
          </p>
        </div>
      ) : null}

      {warnings.length > 0 ? (
        <div className="border border-suite-accent/60 bg-suite-accent/10 p-3 text-xs text-suite-text">
          {warnings.map((w) => (
            <p key={w}>Warning: {w}</p>
          ))}
        </div>
      ) : null}
    </div>
  );
}
