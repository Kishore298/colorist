import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/media.js';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState('');
  const [visible, setVisible] = useState(false);
  const ringRef = useRef(null);
  const pos = useRef({ x: -100, y: -100, tx: -100, ty: -100 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer || prefersReducedMotion()) return undefined;

    setEnabled(true);

    let rafId = 0;

    const onMove = (e) => {
      pos.current.tx = e.clientX;
      pos.current.ty = e.clientY;
      setVisible(true);

      const target = e.target?.closest?.('[data-cursor]');
      setLabel(target ? target.getAttribute('data-cursor') || '' : '');
    };

    const onLeave = () => {
      setVisible(false);
      setLabel('');
    };

    const tick = () => {
      const p = pos.current;
      p.x += (p.tx - p.x) * 0.22;
      p.y += (p.ty - p.y) * 0.22;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled) return null;

  const active = Boolean(label);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[60] flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-300 ease-suite ${
        visible ? 'opacity-100' : 'opacity-0'
      } ${
        active
          ? 'h-16 w-16 border-suite-accent bg-suite-bg/85 backdrop-blur-sm'
          : 'h-5 w-5 border-suite-text/45 bg-transparent'
      }`}
    >
      {active ? (
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-suite-text">
          {label}
        </span>
      ) : null}
    </div>
  );
}
