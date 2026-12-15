import RgbParadeMark from './RgbParadeMark.jsx';

export default function TimecodeLabel({ index = '', label = '' }) {
  const display = label || index;
  if (!display) return null;

  return (
    <div className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-muted">
      <RgbParadeMark />
      <span>{display}</span>
    </div>
  );
}
