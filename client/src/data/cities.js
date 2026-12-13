// =============================================================================
// Cities for the "Surprise me" button: a spread of climates so the moods,
// recipes and playlists change a lot between picks
// =============================================================================

const city = (name, region, country, lat, lon) => ({ name, region, country, lat, lon });

export const SURPRISE_CITIES = [
  city('Reykjavík', '', 'IS', 64.1466, -21.9426),
  city('Marrakesh', '', 'MA', 31.6295, -7.9811),
  city('Tokyo', '', 'JP', 35.6762, 139.6503),
  city('Buenos Aires', '', 'AR', -34.6037, -58.3816),
  city('Mumbai', 'Maharashtra', 'IN', 19.076, 72.8777),
  city('Anchorage', 'Alaska', 'US', 61.2181, -149.9003),
  city('Cape Town', 'Western Cape', 'ZA', -33.9249, 18.4241),
  city('Edinburgh', 'Scotland', 'GB', 55.9533, -3.1883),
  city('Honolulu', 'Hawaii', 'US', 21.3069, -157.8583),
  city('Dubai', '', 'AE', 25.2048, 55.2708),
  city('Lima', '', 'PE', -12.0464, -77.0428),
  city('Oslo', '', 'NO', 59.9139, 10.7522),
  city('Singapore', '', 'SG', 1.3521, 103.8198),
  city('Hobart', 'Tasmania', 'AU', -42.8821, 147.3272),
  city('Montréal', 'Quebec', 'CA', 45.5019, -73.5674),
  city('Nairobi', '', 'KE', -1.2921, 36.8219),
];

// Random city, never the one currently shown.
export function randomCity(current) {
  const pool = SURPRISE_CITIES.filter((c) => c.name !== current?.name);
  return pool[Math.floor(Math.random() * pool.length)];
}
