// =============================================================================
// Classification: turns raw weather into a "mood", a season and a
// temperature band. These drive recipe picks, playlists and page colours.
// =============================================================================

// ---- Weather mood -------------------------------------------------------------
// Priority: stormy > snowy > rainy > hot > cold > windy > sunny > cloudy > mild
// conditionId groups: https://openweathermap.org/weather-conditions
export function classifyWeather({ conditionId, tempC, windMs = 0 }) {
  const group = Math.floor(conditionId / 100);
  if (group === 2) return 'stormy';                  // 2xx thunderstorm
  if (group === 6) return 'snowy';                   // 6xx snow
  if (group === 3 || group === 5) return 'rainy';    // 3xx drizzle, 5xx rain
  if (tempC >= 28) return 'hot';
  if (tempC <= -5) return 'cold';
  if (windMs >= 10) return 'windy';
  if (conditionId === 800 || conditionId === 801) return 'sunny';
  if (conditionId >= 802 && conditionId <= 804) return 'cloudy';
  return tempC <= 8 ? 'cold' : 'mild';
}

// ---- Season (flipped for the southern hemisphere) -------------------------------
export function getSeason(date = new Date(), lat = 0) {
  const m = date.getUTCMonth();
  const s = m >= 2 && m <= 4 ? 'spring' : m <= 7 && m >= 5 ? 'summer' : m <= 10 && m >= 8 ? 'autumn' : 'winter';
  if (lat >= 0) return s;
  return { spring: 'autumn', autumn: 'spring', summer: 'winter', winter: 'summer' }[s];
}

// ---- Temperature band (°C) --------------------------------------------------------
export const tempBand = (c) => (c >= 24 ? 'hot' : c >= 14 ? 'warm' : c >= 5 ? 'cool' : 'cold');
