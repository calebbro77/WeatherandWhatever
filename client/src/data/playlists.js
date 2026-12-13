// =============================================================================
// Playlists: one Spotify playlist per weather mood
// -----------------------------------------------------------------------------
// Keys match the moods returned by the server (server/src/services/classify.js).
// `id` is the part after /playlist/ in an open.spotify.com URL.
// =============================================================================

const playlist = (title, description, id) => ({ title, description, id });

// ---- Mood → playlist --------------------------------------------------------
export const PLAYLISTS = {
  sunny: playlist('Sunny Days', 'Bright, easy songs for blue skies.', '1VtDWF55IEziyMGXnnTtar'),
  hot: playlist('Summer Feel Good', 'Hot-day anthems and cold-drink energy.', '3Oizf1GCJ3OufNj8KQ02U0'),
  rainy: playlist('Rainy Day Acoustic', 'Soft guitars for a window seat.', '37i9dQZF1DXbvABJXBIyiY'),
  stormy: playlist('Stormy Night', 'Moody and cinematic while it rumbles.', '6AJ7WtEyGS6I4pOO3NnYmw'),
  snowy: playlist('Snowy Evening', 'Quiet, glowing tracks for snowfall.', '1zL2r9ACJZP9ZEgaQTTtVj'),
  cold: playlist('Cozy Winter', 'Warm blankets in audio form.', '54NRTuvgDANNROlUkaU2Nc'),
  cloudy: playlist('Cloudy Day Indie', 'Mellow indie for grey skies.', '28WXMwKfoAwEcfYkBY1kKJ'),
  mild: playlist('Spring Morning', 'Light and fresh for an easy day.', '6RRNzNUgihsxatIyiRXje1'),
  windy: playlist('Autumn Coffeehouse', 'Leaf-swirl folk and warm mugs.', '2sa7hC23VVELKzSDlpOKeQ'),
};

// ---- Seasonal overrides -----------------------------------------------------
// In autumn, mild or cloudy weather uses the Autumn Coffeehouse playlist.
export const SEASON_OVERRIDE = { autumn: { mild: 'windy', cloudy: 'windy' } };

// ---- Lookup -----------------------------------------------------------------
export function playlistFor(mood, season) {
  const key = SEASON_OVERRIDE[season]?.[mood] || mood;
  return PLAYLISTS[key] || PLAYLISTS.mild;
}
