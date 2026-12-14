import { Maximize, Minimize, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { formatDurationTimecode } from '../lib/media.js';
import RgbParadeMark from './RgbParadeMark.jsx';

export default function ShowreelModal({ open, onClose, showreel, fallbackPoster }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(showreel?.duration || 0);

  const videoUrl = showreel?.videoAsset?.publicUrl || '';
  const posterUrl = showreel?.poster?.publicUrl || fallbackPoster?.publicUrl || '';
  const title = showreel?.title || 'DI Colorist Showreel';

  const togglePlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    previousFocusRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';

    const timer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === ' ' || e.code === 'Space') {
        if (e.target?.tagName !== 'BUTTON') {
          e.preventDefault();
          togglePlay();
        }
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'Tab' && containerRef.current) {
        const focusables = containerRef.current.querySelectorAll(
          'button, input, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = '';
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [open, onClose, togglePlay, toggleFullscreen, toggleMute]);

  if (!open) return null;

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-suite-bg/95 p-4 backdrop-blur-md sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={containerRef}
        className="flex w-full max-w-6xl flex-col border border-suite-hairline bg-suite-surface"
      >
        <div className="flex items-center justify-between border-b border-suite-hairline px-5 py-3">
          <div className="flex items-center gap-3">
            <RgbParadeMark />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-suite-text">
              {title}
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close showreel player"
            className="inline-flex items-center gap-2 border border-suite-hairline px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-suite-muted transition-colors hover:border-suite-accent hover:text-suite-text"
          >
            <span>Esc</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-suite-bg">
          {videoUrl ? (
            <video
              ref={videoRef}
              src={videoUrl}
              poster={posterUrl || undefined}
              preload="metadata"
              playsInline
              onClick={togglePlay}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
              className="h-full w-full cursor-pointer object-contain"
            />
          ) : (
            <div className="relative flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden p-8 text-center">
              {posterUrl ? (
                <img
                  src={posterUrl}
                  alt={title}
                  className="absolute inset-0 h-full w-full object-cover opacity-35"
                />
              ) : null}
              <div className="relative z-10 max-w-md space-y-2 border border-suite-hairline bg-suite-bg/80 p-6 backdrop-blur-sm">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-suite-accent">
                  Showreel Standby
                </p>
                <p className="font-display text-2xl font-light text-suite-text">
                  Upload primary showreel in Admin Dashboard
                </p>
                <p className="text-xs text-suite-muted">
                  MP4 (H.264 + AAC) reels uploaded via chunked uploader or incoming folder appear here automatically.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-suite-hairline bg-suite-raised px-5 py-3">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!videoUrl}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="inline-flex h-9 w-9 items-center justify-center border border-suite-hairline text-suite-text transition-colors hover:border-suite-accent disabled:opacity-40"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>

          <div className="flex min-w-[180px] flex-1 items-center gap-3">
            <span className="font-mono text-[11px] tabular-nums text-suite-muted">
              {formatDurationTimecode(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              disabled={!videoUrl || !duration}
              aria-label="Seek video timeline"
              onChange={(e) => {
                const t = Number(e.target.value);
                if (videoRef.current) videoRef.current.currentTime = t;
                setCurrentTime(t);
              }}
              style={{
                background: `linear-gradient(to right, #C9954A ${progressPct}%, rgba(255,255,255,0.12) ${progressPct}%)`
              }}
              className="h-1 flex-1 cursor-pointer appearance-none rounded-none accent-suite-accent"
            />
            <span className="font-mono text-[11px] tabular-nums text-suite-muted">
              {formatDurationTimecode(duration)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              disabled={!videoUrl}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="inline-flex h-9 w-9 items-center justify-center border border-suite-hairline text-suite-text transition-colors hover:border-suite-accent disabled:opacity-40"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              className="inline-flex h-9 w-9 items-center justify-center border border-suite-hairline text-suite-text transition-colors hover:border-suite-accent"
            >
              {isFullscreen ? (
                <Minimize className="h-4 w-4" />
              ) : (
                <Maximize className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
