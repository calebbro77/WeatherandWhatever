// =============================================================================
// Formatting helpers: units, times, dates and weather icons
// =============================================================================

// ---- Temperature & wind -----------------------------------------------------
const toF = (c) => (c * 9) / 5 + 32;
export const fmtTemp = (c, unit) => `${Math.round(unit === 'F' ? toF(c) : c)}°`;
export const fmtWind = (ms, unit) => (unit === 'F' ? `${Math.round(ms * 2.237)} mph` : `${Math.round(ms * 3.6)} km/h`);

// ---- Time & date ------------------------------------------------------------
// Local "HH:MM" for a UTC timestamp (ms) at a location's UTC offset (seconds).
export const fmtClock = (ms, offsetSec) => new Date(ms + offsetSec * 1000).toISOString().slice(11, 16);
// Short weekday ("Mon") for a YYYY-MM-DD date string.
export const dayName = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' });
