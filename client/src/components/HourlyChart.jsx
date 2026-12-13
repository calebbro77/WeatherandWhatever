// =============================================================================
// HourlyChart: 3-hour temperature line + chance-of-rain bars for one day.
// Two stacked panels share one time axis (never a dual y-axis). Hover, touch
// or arrow keys move a crosshair with a readout; a table view is included.
// =============================================================================

import { useEffect, useRef, useState } from 'react';
import { fmtTemp } from '../lib/format.js';

// ---- Layout (px) ---------------------------------------------------------------------
const PAD = { left: 40, right: 12 };
const TEMP_H = 130, TEMP_TOP = 20, TEMP_BOTTOM = 10;
const RAIN_H = 70, RAIN_TOP = 8, RAIN_BOTTOM = 22;
const toUnit = (c, unit) => (unit === 'F' ? (c * 9) / 5 + 32 : c);

// Bar with 4px rounded top, flat bottom anchored at the baseline.
function barPath(x, y, w, h) {
  if (h <= 0) return '';
  const r = Math.min(4, w / 2, h);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

export default function HourlyChart({ hours, unit }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(600);
  const [active, setActive] = useState(null); // index under the crosshair

  // ---- Responsive width ---------------------------------------------------------
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(260, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => setActive(null), [hours]);

  if (!hours?.length) return null;

  // ---- Scales ---------------------------------------------------------------------
  const n = hours.length;
  const plotW = width - PAD.left - PAD.right;
  const band = plotW / n;
  const cx = (i) => PAD.left + band * (i + 0.5);
  const temps = hours.map((h) => toUnit(h.tempC, unit));
  let lo = Math.floor(Math.min(...temps)) - 1, hi = Math.ceil(Math.max(...temps)) + 1;
  if (hi - lo < 4) { const mid = (hi + lo) / 2; lo = Math.floor(mid - 2); hi = Math.ceil(mid + 2); }
  const ty = (t) => TEMP_TOP + (1 - (t - lo) / (hi - lo)) * (TEMP_H - TEMP_TOP - TEMP_BOTTOM);
  const rainBase = RAIN_H - RAIN_BOTTOM;
  const ry = (p) => RAIN_TOP + (1 - p) * (rainBase - RAIN_TOP);
  const barW = Math.min(28, band - 4); // ≥2px gap each side

  const line = temps.map((t, i) => `${i ? 'L' : 'M'}${cx(i)},${ty(t)}`).join('');
  const iMax = temps.indexOf(Math.max(...temps));
  const iMin = temps.indexOf(Math.min(...temps));
  const ticks = [lo, Math.round((lo + hi) / 2), hi];

  // ---- Interaction ------------------------------------------------------------------
  const indexAt = (clientX) => {
    const rect = wrapRef.current.getBoundingClientRect();
    const i = Math.floor((clientX - rect.left - PAD.left) / band);
    return i >= 0 && i < n ? i : null;
  };
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); setActive((a) => (a === null ? 0 : Math.min(n - 1, a + 1))); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setActive((a) => (a === null ? n - 1 : Math.max(0, a - 1))); }
    if (e.key === 'Escape') setActive(null);
  };
  const h = active !== null ? hours[active] : null;
  const tipLeft = active !== null ? Math.min(Math.max(cx(active), 70), width - 70) : 0;

  // ---- Render -----------------------------------------------------------------------
  return (
    <div className="hourly">
      <div
        ref={wrapRef} className="hourly-plot" tabIndex={0}
        aria-label="Hourly chart. Use left and right arrow keys to read each time."
        onPointerMove={(e) => setActive(indexAt(e.clientX))}
        onPointerDown={(e) => setActive(indexAt(e.clientX))}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
        onKeyDown={onKey} onBlur={() => setActive(null)}
      >
        {/* ---- Temperature panel ---- */}
        <p className="hourly-label">Temperature (°{unit})</p>
        <svg width={width} height={TEMP_H} aria-hidden>
          {ticks.map((t) => (
            <g key={t}>
              <line className="grid" x1={PAD.left} x2={width - PAD.right} y1={ty(t)} y2={ty(t)} />
              <text className="axis" x={PAD.left - 8} y={ty(t) + 4} textAnchor="end">{t}°</text>
            </g>
          ))}
          {active !== null && <line className="crosshair" x1={cx(active)} x2={cx(active)} y1={TEMP_TOP - 10} y2={TEMP_H} />}
          <path className="temp-line" d={line} />
          {/* direct labels: high and low only */}
          {[iMax, iMin].filter((v, k, a) => a.indexOf(v) === k).map((i) => (
            <text key={i} className="point-label" x={cx(i)} y={ty(temps[i]) + (i === iMax ? -9 : 17)} textAnchor="middle">{Math.round(temps[i])}°</text>
          ))}
          {n === 1 || active !== null
            ? <circle className="temp-dot" cx={cx(active ?? 0)} cy={ty(temps[active ?? 0])} r="5" />
            : null}
        </svg>

        {/* ---- Rain panel ---- */}
        <p className="hourly-label">Chance of rain</p>
        <svg width={width} height={RAIN_H} aria-hidden>
          <line className="grid" x1={PAD.left} x2={width - PAD.right} y1={ry(1)} y2={ry(1)} />
          <text className="axis" x={PAD.left - 8} y={ry(1) + 4} textAnchor="end">100%</text>
          <line className="baseline" x1={PAD.left} x2={width - PAD.right} y1={rainBase} y2={rainBase} />
          {active !== null && <line className="crosshair" x1={cx(active)} x2={cx(active)} y1={0} y2={rainBase} />}
          {hours.map((hr, i) => (
            <path key={i} className={`rain-bar ${active === i ? 'on' : ''}`} d={barPath(cx(i) - barW / 2, ry(hr.pop), barW, rainBase - ry(hr.pop))} />
          ))}
          {hours.map((hr, i) => (
            <text key={i} className="axis" x={cx(i)} y={RAIN_H - 6} textAnchor="middle">{hr.time}</text>
          ))}
        </svg>

        {/* ---- Tooltip ---- */}
        {h && (
          <div className="tip" style={{ left: tipLeft }} role="status">
            <b>{h.time}</b>
            <span>{fmtTemp(h.tempC, unit)}</span>
            <span>{Math.round(h.pop * 100)}% rain</span>
          </div>
        )}
      </div>

      {/* ---- Table view ---- */}
      <details className="table-view">
        <summary>Show as table</summary>
        <table>
          <thead><tr><th scope="col">Time</th><th scope="col">Temp</th><th scope="col">Chance of rain</th></tr></thead>
          <tbody>{hours.map((hr) => <tr key={hr.time}><td>{hr.time}</td><td>{fmtTemp(hr.tempC, unit)}</td><td>{Math.round(hr.pop * 100)}%</td></tr>)}</tbody>
        </table>
      </details>
    </div>
  );
}
