import { useId } from 'react';

/**
 * Differensial tenglamalar va vektorlar uchun moslashuvchan SVG grafik komponenti
 */
export default function OdeGraph({
  xMin = -4,
  xMax = 4,
  yMin = -4,
  yMax = 4,
  slopeFn = null,
  curves = [],
  vectors = [],
  points = [],
  xLabel = 'x',
  yLabel = 'y',
  caption,
}) {
  const rawId = useId();
  const clipId = `plot-clip-${rawId.replace(/:/g, '')}`;
  const width = 560;
  const height = 360;
  const pad = 34;

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
  const toSvgX = (x) => pad + ((x - xMin) / (xMax - xMin)) * (width - 2 * pad);
  const toSvgY = (y) => height - pad - ((y - yMin) / (yMax - yMin)) * (height - 2 * pad);

  const ticksX = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += 1) ticksX.push(x);
  const ticksY = [];
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y += 1) ticksY.push(y);

  // Yo'nalish maydoni (slope field) chiziqchalari
  const slopeSegments = [];
  if (slopeFn) {
    const nx = 15;
    const ny = 11;
    const dx = (xMax - xMin) / (nx - 1);
    const dy = (yMax - yMin) / (ny - 1);
    const segHalf = Math.min(dx, dy) * 0.34;

    for (let i = 0; i < nx; i += 1) {
      for (let j = 0; j < ny; j += 1) {
        const x = xMin + i * dx;
        const y = yMin + j * dy;
        const m = slopeFn(x, y);
        if (!Number.isFinite(m)) continue;
        const angle = Math.atan(m);
        const sx = segHalf * Math.cos(angle);
        const sy = segHalf * Math.sin(angle);
        slopeSegments.push({
          x1: toSvgX(x - sx),
          y1: toSvgY(y - sy),
          x2: toSvgX(x + sx),
          y2: toSvgY(y + sy),
        });
      }
    }
  }

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={caption || 'Matematik grafik'}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={pad} y={pad} width={width - 2 * pad} height={height - 2 * pad} />
            </clipPath>
          </defs>

          {/* Panjara */}
          {ticksX.map((tx) => (
            <line
              key={`gx-${tx}`}
              x1={toSvgX(tx)}
              y1={pad}
              x2={toSvgX(tx)}
              y2={height - pad}
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-800"
              strokeWidth={tx === 0 ? 1.8 : 1}
            />
          ))}
          {ticksY.map((ty) => (
            <line
              key={`gy-${ty}`}
              x1={pad}
              y1={toSvgY(ty)}
              x2={width - pad}
              y2={toSvgY(ty)}
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-800"
              strokeWidth={ty === 0 ? 1.8 : 1}
            />
          ))}

          {/* Asosiy o'qlar */}
          {yMin <= 0 && yMax >= 0 && (
            <line
              x1={pad}
              y1={toSvgY(0)}
              x2={width - pad}
              y2={toSvgY(0)}
              stroke="currentColor"
              className="text-slate-500 dark:text-slate-400"
              strokeWidth={2}
            />
          )}
          {xMin <= 0 && xMax >= 0 && (
            <line
              x1={toSvgX(0)}
              y1={pad}
              x2={toSvgX(0)}
              y2={height - pad}
              stroke="currentColor"
              className="text-slate-500 dark:text-slate-400"
              strokeWidth={2}
            />
          )}

          {/* O'q raqamlari */}
          {ticksX
            .filter((tx) => tx !== 0)
            .map((tx) => (
              <text
                key={`tx-${tx}`}
                x={toSvgX(tx)}
                y={height - pad + 16}
                textAnchor="middle"
                className="fill-slate-500 text-[11px] font-semibold dark:fill-slate-400"
              >
                {tx}
              </text>
            ))}
          {ticksY
            .filter((ty) => ty !== 0)
            .map((ty) => (
              <text
                key={`ty-${ty}`}
                x={pad - 8}
                y={toSvgY(ty) + 4}
                textAnchor="end"
                className="fill-slate-500 text-[11px] font-semibold dark:fill-slate-400"
              >
                {ty}
              </text>
            ))}

          <text
            x={width - pad + 10}
            y={clamp(toSvgY(0) + 4, pad + 12, height - pad - 4)}
            className="fill-slate-700 text-xs font-bold dark:fill-slate-300"
          >
            {xLabel}
          </text>
          <text
            x={clamp(toSvgX(0), pad + 12, width - pad - 12)}
            y={pad - 10}
            textAnchor="middle"
            className="fill-slate-700 text-xs font-bold dark:fill-slate-300"
          >
            {yLabel}
          </text>

          {/* Yo'nalish maydoni */}
          <g clipPath={`url(#${clipId})`}>
            {slopeSegments.map((s, idx) => (
              <line
                key={idx}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke="currentColor"
                className="text-sky-500/70 dark:text-sky-400/60"
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            ))}

            {/* Integral egri chiziqlar */}
            {curves.map((curve, cIdx) => {
              const d = curve.points
                .map(
                  (pt, i) =>
                    `${i === 0 ? 'M' : 'L'} ${toSvgX(pt.x).toFixed(2)} ${toSvgY(pt.y).toFixed(2)}`,
                )
                .join(' ');
              if (!d) return null;
              return (
                <path
                  key={cIdx}
                  d={d}
                  fill="none"
                  stroke={curve.color || '#4f46e5'}
                  strokeWidth={curve.strokeWidth || 2.8}
                  strokeDasharray={curve.dashed ? '6 4' : undefined}
                />
              );
            })}

            {/* Vektorlar */}
            {vectors.map((vec, vIdx) => {
              const x1 = toSvgX(vec.x0 || 0);
              const y1 = toSvgY(vec.y0 || 0);
              const x2 = toSvgX(vec.x1);
              const y2 = toSvgY(vec.y1);
              const angle = Math.atan2(y2 - y1, x2 - x1);
              const headLen = 10;
              const ax1 = x2 - headLen * Math.cos(angle - Math.PI / 7);
              const ay1 = y2 - headLen * Math.sin(angle - Math.PI / 7);
              const ax2 = x2 - headLen * Math.cos(angle + Math.PI / 7);
              const ay2 = y2 - headLen * Math.sin(angle + Math.PI / 7);
              return (
                <g key={vIdx}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={vec.color || '#4f46e5'}
                    strokeWidth={3}
                    strokeDasharray={vec.dashed ? '5 4' : undefined}
                  />
                  <polygon
                    points={`${x2},${y2} ${ax1},${ay1} ${ax2},${ay2}`}
                    fill={vec.color || '#4f46e5'}
                  />
                  {vec.label && (
                    <text
                      x={(x1 + x2) / 2 + 8}
                      y={(y1 + y2) / 2 - 8}
                      fill={vec.color || '#4f46e5'}
                      className="text-xs font-extrabold"
                    >
                      {vec.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Nuqtalar */}
            {points.map((pt, pIdx) => (
              <g key={pIdx}>
                <circle
                  cx={toSvgX(pt.x)}
                  cy={toSvgY(pt.y)}
                  r={5.5}
                  fill={pt.color || '#ef4444'}
                  stroke="#ffffff"
                  strokeWidth={1.8}
                />
                {pt.label && (
                  <text
                    x={toSvgX(pt.x) + 8}
                    y={toSvgY(pt.y) - 8}
                    className="fill-slate-900 text-xs font-bold dark:fill-white"
                  >
                    {pt.label}
                  </text>
                )}
              </g>
            ))}
          </g>
        </svg>
      </div>
      {caption && (
        <p className="text-center text-xs font-medium text-slate-600 dark:text-slate-400 sm:text-sm">
          {caption}
        </p>
      )}
    </div>
  );
}
