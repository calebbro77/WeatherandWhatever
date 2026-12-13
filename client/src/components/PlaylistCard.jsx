// =============================================================================
// PlaylistCard: embedded Spotify player matched to the weather mood, with
// chips to switch to a different vibe
// =============================================================================

import { useEffect, useState } from 'react';
import { Music, ExternalLink } from 'lucide-react';
import { PLAYLISTS, playlistFor } from '../data/playlists.js';

export default function PlaylistCard({ mood, season, theme }) {
  const autoKey = Object.keys(PLAYLISTS).find((k) => PLAYLISTS[k] === playlistFor(mood, season));
  const [key, setKey] = useState(autoKey);
  useEffect(() => setKey(autoKey), [autoKey]); // weather changed → back to the matched playlist
  const playlist = PLAYLISTS[key] || PLAYLISTS.mild;

  return (
    <section className="card music" aria-labelledby="mus">
      <h2 id="mus" className="section-title"><Music size={22} aria-hidden /> <span className="hl">{playlist.title}</span></h2>
      <p className="quote">“{playlist.description}”</p>

      {/* ---- Vibe switcher ---- */}
      <div className="chips" role="group" aria-label="Pick a different vibe">
        {Object.entries(PLAYLISTS).map(([k, p]) => (
          <button key={k} className="chip" aria-pressed={k === key} onClick={() => setKey(k)}>
            {p.title}{k === autoKey && ' ★'}
          </button>
        ))}
      </div>

      {/* ---- Player ---- */}
      {/* Border lives on the wrapper: Spotify switches to its compact layout if the iframe is under 352px tall. */}
      <div className="player">
        <iframe
          key={`${playlist.id}-${theme}`}
          title={`Spotify: ${playlist.title}`}
          src={`https://open.spotify.com/embed/playlist/${playlist.id}${theme === 'dark' ? '?theme=0' : ''}`}
          width="100%" height="352" allow="encrypted-media" loading="lazy"
        />
      </div>
      <a className="btn" href={`https://open.spotify.com/playlist/${playlist.id}`} target="_blank" rel="noreferrer">
        Open in Spotify <ExternalLink size={14} aria-hidden />
      </a>
      <p className="note">★ = matched to today's weather</p>
    </section>
  );
}
