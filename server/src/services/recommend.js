// =============================================================================
// Recommendations: scores recipes against the current weather and returns
// the best matches that fit the chosen diet
// =============================================================================

import { tempBand } from './classify.js';

const BANDS = ['cold', 'cool', 'warm', 'hot'];

// ---- Scoring --------------------------------------------------------------------
// weather mood match +5, season match +2, temperature band match +2 (adjacent +1)
export function scoreRecipe(r, { mood, season, tempC }) {
  let s = 0;
  if (mood && r.weatherTags.includes(mood)) s += 5;
  if (season && r.seasonTags.includes(season)) s += 2;
  if (typeof tempC === 'number' && Number.isFinite(tempC) && r.temperaturePreference !== 'any') {
    const d = Math.abs(BANDS.indexOf(r.temperaturePreference) - BANDS.indexOf(tempBand(tempC)));
    s += d === 0 ? 2 : d === 1 ? 1 : 0;
  }
  return s;
}

// ---- Ranking --------------------------------------------------------------------
// Mood matches first, padded with partial matches (still best-first) so a strict
// diet filter does not leave the list nearly empty; if nothing scores, anything that fits the diet.
export function recommend(recipes, ctx, diet = [], limit = 3) {
  const pool = recipes.filter((r) => diet.every((d) => r.dietaryTags.includes(d)));
  const scored = pool.map((r) => ({ r, s: scoreRecipe(r, ctx) })).sort((a, b) => b.s - a.s || a.r.name.localeCompare(b.r.name));
  const relevant = scored.filter((x) => x.s > 0);
  return (relevant.length ? relevant : scored).slice(0, limit).map((x) => x.r);
}
