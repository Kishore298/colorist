export default function RgbParadeMark({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-[2px] ${className}`}
    >
      <span className="h-2.5 w-[2px] bg-suite-paradeRed/80" />
      <span className="h-3.5 w-[2px] bg-suite-paradeGreen/80" />
      <span className="h-2 w-[2px] bg-suite-paradeBlue/80" />
    </span>
  );
}
