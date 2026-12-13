// =============================================================================
// SearchBar: city search, "Use my location", "Surprise me", recent-search
// chips, and the "did you mean…" list when a name matches several places
// =============================================================================

import { useState } from 'react';
import { Search, LocateFixed, Dices, X } from 'lucide-react';
import { api } from '../lib/api.js';

export default function SearchBar({ recent, onSelect, onSurprise, onClearRecent, onError }) {
  const [query, setQuery] = useState('');
  const [choices, setChoices] = useState([]);
  const [locating, setLocating] = useState(false);

  // ---- Actions --------------------------------------------------------------
  const pick = (place) => { onSelect(place); setChoices([]); setQuery(''); };

  async function search(e) {
    e.preventDefault();
    const q = query.trim();
    if (!q) { onError('Type a city name to search.'); return; }
    onError(''); setChoices([]);
    try {
      const { results } = await api(`/geocode?q=${encodeURIComponent(q)}`);
      if (!results.length) onError(`No places found for "${q}". Check the spelling or try a nearby city.`);
      else if (results.length === 1) pick(results[0]);
      else setChoices(results);
    } catch (err) { onError(err.message); }
  }

  function useMyLocation() {
    if (!navigator.geolocation) { onError('Your browser does not support location.'); return; }
    setLocating(true); onError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLocating(false); onSelect({ lat: pos.coords.latitude, lon: pos.coords.longitude }, { remember: false }); },
      () => { setLocating(false); onError('Could not get your location. Check the browser permission and try again.'); },
      { timeout: 10000, maximumAge: 600000 },
    );
  }

  // ---- Render ---------------------------------------------------------------
  return (
    <div className="search-area">
      <form className="search" onSubmit={search} role="search">
        <label htmlFor="q" className="sr">City name</label>
        <input id="q" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a city, e.g. São Paulo" maxLength={100} />
        <button type="submit" className="btn btn-dark"><Search size={18} aria-hidden /> Search</button>
      </form>

      {/* ---- Quick actions ---- */}
      <div className="quick">
        <button type="button" className="btn" onClick={useMyLocation} disabled={locating}>
          <LocateFixed size={16} aria-hidden /> {locating ? 'Locating…' : 'Use my location'}
        </button>
        <button type="button" className="btn btn-sun" onClick={onSurprise}>
          <Dices size={16} aria-hidden /> Surprise me
        </button>
      </div>

      {/* ---- Recent searches ---- */}
      {recent.length > 0 && (
        <div className="recent" aria-label="Recent searches">
          <span className="label">Recent</span>
          {recent.map((c) => (
            <button key={`${c.lat},${c.lon}`} type="button" className="chip" onClick={() => pick(c)}>{c.name}</button>
          ))}
          <button type="button" className="chip chip-ghost" onClick={onClearRecent} aria-label="Clear recent searches"><X size={14} aria-hidden /></button>
        </div>
      )}

      {/* ---- Multiple matches ---- */}
      {choices.length > 0 && (
        <ul className="choices" aria-label="Choose a location">
          {choices.map((c) => (
            <li key={`${c.lat},${c.lon}`}>
              <button className="btn" onClick={() => pick(c)}>{c.name}{c.region && `, ${c.region}`}, {c.country}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
