// =============================================================================
// Unit tests (npm test): mood classification, seasons, forecast aggregation
// and recipe recommendations
// =============================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyWeather, getSeason } from '../src/services/classify.js';
import { aggregateForecast } from '../src/services/weather.js';
import { scoreRecipe, recommend } from '../src/services/recommend.js';

test('storms outrank heat', () => assert.equal(classifyWeather({ conditionId: 211, tempC: 32 }), 'stormy'));
test('clear and cold', () => assert.equal(classifyWeather({ conditionId: 800, tempC: -10 }), 'cold'));
test('clear mild is sunny', () => assert.equal(classifyWeather({ conditionId: 800, tempC: 18 }), 'sunny'));
test('southern hemisphere flips season', () => assert.equal(getSeason(new Date('2026-01-15'), -30), 'summer'));
test('forecast groups by local day', () => {
  const mk = (dt, t) => ({ dt, main: { temp_min: t, temp_max: t }, weather: [{ id: 800, description: 'clear', icon: '01n' }], pop: 0 });
  const base = Date.parse('2026-06-01T03:00:00Z') / 1000; // still 31 May at UTC-8
  const out = aggregateForecast([mk(base, 10), mk(base + 3 * 3600, 12), mk(base + 24 * 3600, 20)], -8 * 3600);
  assert.equal(out[0].date, '2026-05-31');
  assert.equal(out[0].maxC, 12);
  assert.deepEqual(out[0].hours.map((h) => h.time), ['19:00', '22:00']); // local times at UTC-8
});
test('recommend matches mood and honors diet', () => {
  const rs = [
    { name: 'a', weatherTags: ['rainy'], seasonTags: ['autumn'], temperaturePreference: 'cool', dietaryTags: ['vegan'] },
    { name: 'b', weatherTags: ['hot'], seasonTags: ['summer'], temperaturePreference: 'hot', dietaryTags: [] },
  ];
  assert.equal(scoreRecipe(rs[0], { mood: 'rainy', season: 'autumn', tempC: 10 }), 9);
  assert.equal(recommend(rs, { mood: 'rainy' }, [])[0].name, 'a');
  assert.equal(recommend(rs, { mood: 'hot' }, ['vegan']).length, 1);
});
test('recommend pads mood matches with partial matches, best first', () => {
  const rs = [
    { name: 'match', weatherTags: ['rainy'], seasonTags: [], temperaturePreference: 'any', dietaryTags: [] },
    { name: 'season', weatherTags: ['hot'], seasonTags: ['winter'], temperaturePreference: 'any', dietaryTags: [] },
    { name: 'none', weatherTags: ['hot'], seasonTags: ['summer'], temperaturePreference: 'any', dietaryTags: [] },
  ];
  assert.deepEqual(recommend(rs, { mood: 'rainy', season: 'winter' }, [], 9).map((r) => r.name), ['match', 'season']);
});
