import { useMemo } from 'react';

const PRESET_CURVES = {
  log: {
    r: [56, 52, 54, 48, 50, 52, 46, 54, 58, 50, 48, 52],
    g: [54, 50, 52, 49, 51, 50, 48, 52, 55, 51, 49, 51],
    b: [58, 54, 55, 51, 52, 54, 50, 55, 59, 53, 51, 54],
    spread: 14
  },
  graded: {
    r: [86, 62, 34, 72, 92, 44, 24, 78, 88, 54, 30, 74],
    g: [78, 58, 38, 66, 84, 48, 28, 70, 80, 50, 34, 68],
    b: [64, 48, 42, 54, 70, 52, 36, 58, 66, 44, 38, 56],
    spread: 42
  },
  conform: {
    r: [50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50],
    g: [50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50],
    b: [50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50],
    spread: 8
  },
  lut: {
    r: [74, 56, 40, 64, 80, 46, 32, 68, 76, 52, 38, 66],
    g: [72, 54, 42, 62, 78, 48, 34, 66, 74, 50, 40, 64],
    b: [68, 52, 44, 58, 72, 50, 38, 62, 70, 48, 42, 60],
    spread: 32
  },
  aces: {
    r: [84, 60, 32, 70, 88, 42, 22, 74, 86, 52, 28, 72],
    g: [84, 60, 32, 70, 88, 42, 22, 74, 86, 52, 28, 72],
    b: [84, 60, 32, 70, 88, 42, 22, 74, 86, 52, 28, 72],
    spread: 40
  },
  match: {
    r: [82, 64, 38, 72, 86, 48, 28, 76, 84, 56, 34, 74],
    g: [76, 58, 36, 66, 80, 46, 26, 70, 78, 52, 32, 68],
    b: [68, 52, 40, 58, 72, 50, 34, 62, 70, 48, 36, 60],
    spread: 38
  },
  hdr: {
    r: [96, 68, 22, 78, 98, 40, 14, 84, 94, 56, 20, 82],
    g: [90, 64, 24, 72, 92, 44, 18, 78, 88, 52, 24, 76],
    b: [78, 56, 30, 62, 82, 48, 24, 66, 76, 48, 28, 64],
    spread: 52
  },
  dcp: {
    r: [82, 58, 30, 68, 86, 40, 20, 74, 84, 50, 28, 70],
    g: [80, 58, 32, 66, 84, 42, 22, 72, 82, 50, 30, 68],
    b: [74, 54, 34, 62, 78, 44, 24, 66, 76, 48, 32, 64],
    spread: 40
  }
};

function buildChannelPath(samples, xOffset, channelWidth, height, spread) {
  const stepX = channelWidth / (samples.length - 1);
  let top = '';
  let bottom = '';

  samples.forEach((val, idx) => {
    const x = (xOffset + idx * stepX).toFixed(1);
    const centerY = height - (val / 100) * (height - 16) - 8;
    const half = (spread / 100) * (height * 0.32);
    const yTop = Math.max(4, centerY - half).toFixed(1);
    const yBot = Math.min(height - 4, centerY + half).toFixed(1);
    top += idx === 0 ? `M${x},${yTop}` : ` L${x},${yTop}`;
    bottom = ` L${x},${yBot}${bottom}`;
  });

  return `${top}${bottom} Z`;
}

export default function RgbParadeSvg({
  progress = 1,
  preset = null,
  className = ''
}) {
  const width = 360;
  const height = 84;
  const channelW = 104;

  const { rPath, gPath, bPath } = useMemo(() => {
    const target = preset && PRESET_CURVES[preset] ? PRESET_CURVES[preset] : PRESET_CURVES.graded;
    const base = PRESET_CURVES.log;
    const t = Math.max(0, Math.min(1, progress));

    const lerpArr = (a, b) => a.map((v, i) => v + (b[i] - v) * t);
    const spread = base.spread + (target.spread - base.spread) * t;

    return {
      rPath: buildChannelPath(lerpArr(base.r, target.r), 8, channelW, height, spread),
      gPath: buildChannelPath(lerpArr(base.g, target.g), 128, channelW, height, spread),
      bPath: buildChannelPath(lerpArr(base.b, target.b), 248, channelW, height, spread)
    };
  }, [progress, preset]);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className={`w-full overflow-visible ${className}`}
    >
      {/* Graticule lines (100 / 50 / 0 IRE) */}
      {[12, 42, 72].map((y) => (
        <line
          key={y}
          x1="0"
          y1={y}
          x2={width}
          y2={y}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
      ))}

      {/* Channel dividers */}
      <line x1="120" y1="4" x2="120" y2={height - 4} stroke="rgba(255,255,255,0.08)" />
      <line x1="240" y1="4" x2="240" y2={height - 4} stroke="rgba(255,255,255,0.08)" />

      <path d={rPath} fill="rgba(200, 75, 75, 0.35)" stroke="#C84B4B" strokeWidth="1.2" />
      <path d={gPath} fill="rgba(78, 168, 106, 0.35)" stroke="#4EA86A" strokeWidth="1.2" />
      <path d={bPath} fill="rgba(74, 123, 200, 0.35)" stroke="#4A7BC8" strokeWidth="1.2" />
    </svg>
  );
}
