// =============================================================================
// Weather service: OpenWeatherMap API calls (geocoding, current weather,
// 5-day forecast) and conversion of the 3-hour forecast into daily summaries
// =============================================================================

import { ApiError } from '../utils/ApiError.js';

const BASE = 'https://api.openweathermap.org';

// ---- OpenWeatherMap request helper ------------------------------------------
async function owm(path, params) {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) throw new ApiError(503, 'Weather service is not configured on the server (missing API key).');
  const url = `${BASE}${path}?${new URLSearchParams({ ...params, appid: key, units: 'metric' })}`;
  let res;
  try { res = await fetch(url, { signal: AbortSignal.timeout(8000) }); }
  catch { throw new ApiError(502, 'Could not reach the weather service. Try again shortly.'); }
  if (res.status === 404) throw new ApiError(404, 'Location not found.');
  if (res.status === 401) throw new ApiError(502, 'Weather service rejected the API key.');
  if (res.status === 429) throw new ApiError(503, 'Weather service is busy. Try again soon.');
  if (!res.ok) throw new ApiError(502, 'Weather service error.');
  return res.json();
}

// ---- Geocoding: city name → up to 5 matching places -------------------------
export async function geocode(q) {
  const list = await owm('/geo/1.0/direct', { q, limit: 5 });
  return list.map((p) => ({ name: p.name, region: p.state || '', country: p.country, lat: p.lat, lon: p.lon }));
}

// ---- Forecast aggregation: 3-hour entries → one summary per local day --------
const dayKey = (dt, tz) => new Date((dt + tz) * 1000).toISOString().slice(0, 10);

export function aggregateForecast(list, tz) {
  const days = new Map();
  for (const e of list) {
    const k = dayKey(e.dt, tz);
    if (!days.has(k)) days.set(k, []);
    days.get(k).push(e);
  }
  return [...days.entries()].map(([date, es]) => {
    // The day's icon/description is its most frequent condition.
    const counts = {};
    es.forEach((e) => { const w = e.weather[0]; counts[w.id] = counts[w.id] || { n: 0, w }; counts[w.id].n++; });
    const top = Object.values(counts).sort((a, b) => b.n - a.n)[0].w;
    return {
      date,
      minC: Math.min(...es.map((e) => e.main.temp_min)),
      maxC: Math.max(...es.map((e) => e.main.temp_max)),
      conditionId: top.id, description: top.description, icon: top.icon.replace('n', 'd'),
      pop: Math.max(...es.map((e) => e.pop || 0)),
      partial: es.length < 8, // fewer than 8 three-hour slots = incomplete day
      // 3-hour readings for the hourly chart; time is local "HH:MM"
      hours: es.map((e) => ({
        time: new Date((e.dt + tz) * 1000).toISOString().slice(11, 16),
        tempC: e.main.temp ?? e.main.temp_max,
        pop: e.pop || 0,
      })),
    };
  }).slice(0, 5);
}

// ---- Current weather + forecast for a location --------------------------------
export async function getWeather({ lat, lon, name, region, country }) {
  const [cur, fc] = await Promise.all([owm('/data/2.5/weather', { lat, lon }), owm('/data/2.5/forecast', { lat, lon })]);
  const tz = cur.timezone ?? 0;
  const w = cur.weather?.[0] || { id: 800, description: 'clear', icon: '01d' };
  return {
    location: { name: name || cur.name, region: region || '', country: country || cur.sys?.country || '', lat: +lat, lon: +lon },
    current: {
      tempC: cur.main.temp, feelsLikeC: cur.main.feels_like, humidity: cur.main.humidity, windMs: cur.wind?.speed ?? 0,
      conditionId: w.id, description: w.description, icon: w.icon,
      sunrise: cur.sys?.sunrise ? cur.sys.sunrise * 1000 : null, sunset: cur.sys?.sunset ? cur.sys.sunset * 1000 : null,
      timezoneOffset: tz, observedAt: cur.dt * 1000,
    },
    forecast: aggregateForecast(fc.list || [], tz),
  };
}
