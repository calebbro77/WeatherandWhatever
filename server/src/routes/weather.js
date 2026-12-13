// =============================================================================
// Weather routes
//   GET /api/geocode?q=            city name → matching places (may be empty)
//   GET /api/weather?lat=&lon=     current weather, 5-day forecast, mood, season
// =============================================================================

import { Router } from 'express';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { geocode, getWeather } from '../services/weather.js';
import { classifyWeather, getSeason } from '../services/classify.js';

const router = Router();

// ---- Validation -------------------------------------------------------------------
const coord = (v, min, max) => {
  const n = Number(v);
  if (v === undefined || v === '' || !Number.isFinite(n) || n < min || n > max) throw new ApiError(400, 'Invalid coordinates.');
  return n;
};

// ---- GET /api/geocode ---------------------------------------------------------------
router.get('/geocode', asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q || q.length > 100) throw new ApiError(400, 'Enter a city name (up to 100 characters).');
  // No matches is a normal answer (200 + empty list), not an error: the client
  // shows the message, and the browser console stays free of 404 noise.
  res.json({ results: await geocode(q) });
}));

// ---- GET /api/weather ---------------------------------------------------------------
router.get('/weather', asyncHandler(async (req, res) => {
  const lat = coord(req.query.lat, -90, 90);
  const lon = coord(req.query.lon, -180, 180);
  const data = await getWeather({ lat, lon, name: req.query.name, region: req.query.region, country: req.query.country });
  const season = getSeason(new Date(data.current.observedAt), lat);
  const mood = classifyWeather({ conditionId: data.current.conditionId, tempC: data.current.tempC, windMs: data.current.windMs });
  res.json({ ...data, mood, season });
}));

export default router;
