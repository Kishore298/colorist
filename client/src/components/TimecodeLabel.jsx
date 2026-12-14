import RgbParadeMark from './RgbParadeMark.jsx';

export default function TimecodeLabel({
  index = '01',
  timecode = '00:00:00:00',
  label = ''
}) {
  return (
    <div className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-suite-muted">
      <RgbParadeMark />
      <span className="text-suite-text/80">{index}</span>
      <span aria-hidden="true" className="text-suite-muted/50">
        /
      </span>
      <span className="tabular-nums text-suite-accent/90">{timecode}</span>
      {label ? (
        <>
          <span aria-hidden="true" className="text-suite-muted/50">
            —
          </span>
          <span>{label}</span>
        </>
      ) : null}
    </div>
  );
}
