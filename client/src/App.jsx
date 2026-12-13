// =============================================================================
// App: top-level page. Holds shared state, loads weather + recipes, and lays
// out the components.
// =============================================================================

import { useEffect, useRef, useState } from 'react';
import { api } from './lib/api.js';
import { useStoredState } from './lib/useStoredState.js';
import { randomCity } from './data/cities.js';
import { playlistFor } from './data/playlists.js';
import Header from './components/Header.jsx';
import SearchBar from './components/SearchBar.jsx';
import CurrentWeather from './components/CurrentWeather.jsx';
import Forecast from './components/Forecast.jsx';
import ThingsToDo from './components/ThingsToDo.jsx';
import RecipeList from './components/RecipeList.jsx';
import Cookbook from './components/Cookbook.jsx';
import PlaylistCard from './components/PlaylistCard.jsx';
import ShareButton from './components/ShareButton.jsx';

// City shown on the very first visit, before the user searches.
const DEFAULT_LOCATION = { name: 'Vancouver', region: 'British Columbia', country: 'CA', lat: 49.2827, lon: -123.1207 };
const RECIPE_POOL = 9; // fetched per weather; RecipeList pages through them 3 at a time
const MAX_RECENT = 5;
const SYSTEM_THEME = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export default function App() {
  // ---- State (saved between visits) ------------------------------------------
  const [location, setLocation] = useStoredState('location', DEFAULT_LOCATION);
  const [unit, setUnit] = useStoredState('unit', 'C');
  const [diet, setDiet] = useStoredState('diet', '');
  const [recent, setRecent] = useStoredState('recent', []);
  const [cookbook, setCookbook] = useStoredState('cookbook', []); // full recipe objects
  const [theme, setTheme] = useStoredState('theme', SYSTEM_THEME); // first visit follows the OS setting

  // ---- State (this visit only) ----------------------------------------------
  const [data, setData] = useState(null);           // weather + mood + season from /api/weather
  const [recipes, setRecipes] = useState([]);
  const [recipeErr, setRecipeErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reqId = useRef(0);

  // ---- Choosing a place -------------------------------------------------------
  function selectLocation(place, { remember = true } = {}) {
    setLocation(place);
    if (remember && place.name) {
      setRecent((list) => [place, ...list.filter((p) => p.name !== place.name)].slice(0, MAX_RECENT));
    }
  }
  const surprise = () => selectLocation(randomCity(data?.location), { remember: false });

  // ---- Cookbook (saved recipes) -----------------------------------------------
  const isSaved = (r) => cookbook.some((s) => s._id === r._id);
  const toggleSave = (r) => setCookbook((list) => (
    list.some((s) => s._id === r._id) ? list.filter((s) => s._id !== r._id) : [r, ...list]
  ));

  // ---- Load weather when the location changes -------------------------------
  useEffect(() => {
    const id = ++reqId.current; // later searches win over stale responses
    const ctl = new AbortController();
    setLoading(true); setError('');
    // Skip empty fields (e.g. "Use my location" has only lat/lon; the server fills in the name).
    const params = new URLSearchParams(Object.entries(location).filter(([, v]) => v !== undefined && v !== ''));
    api(`/weather?${params}`, ctl.signal)
      .then((d) => { if (id === reqId.current) { setData(d); setLoading(false); } })
      .catch((e) => { if (id === reqId.current && e.name !== 'AbortError') { setError(e.message); setLoading(false); } });
    return () => ctl.abort();
  }, [location]);

  // ---- Load recipe recommendations for the weather + diet -------------------
  useEffect(() => {
    if (!data) return;
    const ctl = new AbortController();
    setRecipeErr('');
    const p = new URLSearchParams({ mood: data.mood, season: data.season, temp: data.current.tempC, limit: RECIPE_POOL });
    if (diet) p.set('diet', diet);
    api(`/recipes/recommendations?${p}`, ctl.signal)
      .then((r) => setRecipes(r.recipes))
      .catch((e) => { if (e.name !== 'AbortError') { setRecipes([]); setRecipeErr(e.message); } });
    return () => ctl.abort();
  }, [data, diet]);

  // ---- Theme: mood/season drive the page colours; light/dark from the toggle --
  useEffect(() => {
    document.documentElement.dataset.mood = data?.mood || 'mild';
    document.documentElement.dataset.season = data?.season || '';
  }, [data]);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  // ---- Layout ---------------------------------------------------------------
  return (
    <div className="app">
      <Header unit={unit} onUnitChange={setUnit} theme={theme} onThemeChange={setTheme} />
      <SearchBar
        recent={recent}
        onSelect={selectLocation}
        onSurprise={surprise}
        onClearRecent={() => setRecent([])}
        onError={setError}
      />

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p className="loading" role="status">Checking the sky…</p>}

      {data && (
        <main className={loading ? 'dim' : ''}>
          <CurrentWeather
            location={data.location} current={data.current} mood={data.mood} season={data.season} unit={unit}
            actions={<ShareButton data={data} unit={unit} recipe={recipes[0]} playlist={playlistFor(data.mood, data.season)} />}
          />
          <Forecast days={data.forecast} unit={unit} />
          <ThingsToDo mood={data.mood} />
          <RecipeList recipes={recipes} error={recipeErr} diet={diet} onDietChange={setDiet} isSaved={isSaved} onToggleSave={toggleSave} />
          <Cookbook recipes={cookbook} onToggleSave={toggleSave} />
          <PlaylistCard mood={data.mood} season={data.season} theme={theme} />
        </main>
      )}

      <footer>Weather data from OpenWeatherMap.</footer>
    </div>
  );
}
