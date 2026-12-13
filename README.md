# Weather & Whatever
*Your forecast. Your food. Your soundtrack.*

A React weather app built on the OpenWeatherMap API. Search any city (or use your location) to see current conditions and a 5-day forecast, then get recipes, activity ideas and a Spotify playlist matched to the weather's "mood".

**Live site:** https://weatherandwhatever.onrender.com

**Repository:** https://github.com/calebbro77/WeatherandWhatever

## Features
- **City search or your location**: search by name (with a pick-list when several places match), "Use my location" (browser geolocation), or **Surprise me** for a random city. Recent searches are kept as chips.
- **Current weather**: temperature, feels-like, humidity, wind, sunrise and sunset, with a custom icon set (day and night variants).
- **5-day forecast**: click any day for details and an **hourly chart** (3-hour temperature line + chance-of-rain bars, with hover/touch/keyboard readout and a table view).
- **°C / °F toggle** for temperatures and wind speed (km/h ↔ mph).
- **Weather mood**: each city is classified (sunny, rainy, stormy, snowy…) and the page colours, recipes, activities and playlist all follow it.
- **Things to do**: weather-matched activity ideas with an indoors/outdoors filter and shuffle.
- **What to cook**: recipe recommendations from MongoDB, scored on weather, season and temperature, with diet filters (vegetarian, vegan, gluten-free, dairy-free), "More ideas" paging, and tick-off ingredient and step checklists.
- **My cookbook**: save recipes with ♥; saved recipes persist between visits.
- **Playlist**: embedded Spotify player for the mood, with chips to switch vibe.
- **Share today**: generates an image card of today's weather, recipe and playlist to share, download or copy as text.
- **Dark mode**: follows your system setting on first visit; toggle in the header.
- **Responsive and animated**: works from phone to desktop; hover lifts, press effects, marker-swipe titles and a floating weather icon. Animations are turned off for users who prefer reduced motion.
- **Remembers your settings**: unit, theme, diet, last city, recent searches and cookbook are saved in the browser.

## Setup
Requires **Node 18+**, a free [OpenWeatherMap API key](https://openweathermap.org/api) and a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

1. Install dependencies:
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```
2. Create the server environment file and fill it in:
   ```bash
   cp server/.env.example server/.env
   ```
   | Variable | Value |
   |---|---|
   | `OPENWEATHER_API_KEY` | your OpenWeatherMap key |
   | `MONGODB_URI` | Atlas → Connect → Drivers. Use a **Database Access** user (not your Atlas login) and allow your IP under **Network Access**. |
   | `PORT` | `5000` |
   | `NODE_ENV` | `development` |
   | `CLIENT_ORIGIN` | `http://localhost:5173` |
3. Load the recipes into MongoDB (safe to re-run; it upserts by name):
   ```bash
   npm run seed
   ```
4. Start the API and the React app together:
   ```bash
   npm run dev
   ```
   Open http://localhost:5173. Vite proxies `/api` requests to Express on port 5000.
5. Run the unit tests:
   ```bash
   npm test
   ```

## How it works
The React client never calls OpenWeatherMap directly. It calls this project's Express API, which holds the API key, validates input and talks to OpenWeatherMap and MongoDB. This keeps the key out of the browser.

```
React (Vite)  ──/api──▶  Express  ──▶  OpenWeatherMap (geocoding, current weather, 5-day forecast)
                                   └─▶  MongoDB Atlas (recipes)
```

### Error handling
- **Invalid input**: empty or overlong city names and out-of-range coordinates return clear 400 messages; a city with no matches shows "No places found for …" (the API returns an empty list, so the browser console stays clean).
- **Failed API requests**: OpenWeatherMap timeouts (8 s), a rejected key, rate limits and outages each map to a friendly message instead of a crash.
- **Database down**: recipe routes return 503 "Recipe database is unavailable" while weather keeps working.
- **Stale responses**: if you search quickly, older responses are discarded, and leaving a page aborts its pending requests.
- **Browser features**: geolocation, clipboard and sharing each have a fallback message if blocked or unsupported.

## Libraries and frameworks
| Library | Used for |
|---|---|
| [React 18](https://react.dev) | UI components and state |
| [Vite](https://vitejs.dev) | Dev server, build tool and `/api` proxy |
| [lucide-react](https://lucide.dev) | Icons (weather icons, buttons) |
| [@fontsource-variable/archivo](https://fontsource.org/fonts/archivo) | Self-hosted Archivo font |
| [Express](https://expressjs.com) | API server |
| [Mongoose](https://mongoosejs.com) | MongoDB models and queries |
| [helmet](https://helmetjs.github.io), [cors](https://github.com/expressjs/cors), [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit) | Security headers, CORS and rate limiting |
| [dotenv](https://github.com/motdotla/dotenv) | Loads `server/.env` |
| [concurrently](https://github.com/open-cli-tools/concurrently) | Runs client and server with one command |
| Node's built-in `node:test` | Server unit tests |

External services: [OpenWeatherMap](https://openweathermap.org/api) (weather and geocoding), [MongoDB Atlas](https://www.mongodb.com/atlas) (recipes), [Spotify embeds](https://developer.spotify.com/documentation/embeds) (playlists).

## Code organization
```
client/                         React front end
  src/
    main.jsx                    entry point (mounts <App />, loads font + styles)
    App.jsx                     shared state, data loading, page layout
    components/
      Header.jsx                sticker title, dark mode + °C/°F toggles
      SearchBar.jsx             search, my location, surprise me, recent chips
      CurrentWeather.jsx        "right now" card
      ShareButton.jsx           share image preview, share/download/copy
      Forecast.jsx              5-day cards + selected-day detail
      HourlyChart.jsx           3-hour temperature + rain chart
      WeatherIcon.jsx           condition id → icon
      ThingsToDo.jsx            activity ideas
      RecipeList.jsx            recommendations, diet chips, paging
      RecipeCard.jsx            one recipe (save, checklists)
      Cookbook.jsx              saved recipes
      PlaylistCard.jsx          Spotify player + vibe switcher
    lib/
      api.js                    fetch wrapper for /api
      format.js                 unit, time and date formatting
      useStoredState.js         useState that persists to localStorage
      shareCard.js              draws the share image on a canvas
    data/
      playlists.js              mood → Spotify playlist
      activities.js             mood → activity ideas
      cities.js                 "Surprise me" cities
    styles.css                  theme tokens, mood + dark themes, all styles
server/                         Express API
  src/
    index.js                    middleware, routes, error handler, startup
    routes/weather.js           GET /api/geocode, /api/weather
    routes/recipes.js           GET /api/recipes, /recommendations, /:id
    services/weather.js         OpenWeatherMap calls + daily forecast aggregation
    services/classify.js        weather mood, season, temperature band
    services/recommend.js       recipe scoring
    models/Recipe.js            Mongoose schema
    data/recipes.js             41 seed recipes
    scripts/seed.js             npm run seed
    utils/ApiError.js           HTTP error class + async route wrapper
  test/core.test.js             unit tests
  .env.example                  environment template
render.yaml                     Render deployment blueprint
```

### State management
`App.jsx` owns the shared state (location, weather data, recipes, unit, theme, diet, cookbook) and passes it down as props. Settings that should survive a reload go through `useStoredState`, a small hook that syncs `useState` with `localStorage`. UI-only state (selected forecast day, open recipe, checklist ticks, current vibe) stays inside the component that uses it.

## API
| Route | Returns |
|---|---|
| `GET /api/health` | server and database status |
| `GET /api/geocode?q=` | up to 5 places matching a city name |
| `GET /api/weather?lat=&lon=` | current weather, 5-day forecast with hourly readings, mood, season |
| `GET /api/recipes/recommendations?mood=&season=&temp=&diet=&limit=` | best recipe matches (limit 1–12) |
| `GET /api/recipes?weather=&season=&diet=` | recipes filtered by tags |
| `GET /api/recipes/:id` | one recipe |

## Deploy to Render
1. Push the project to GitHub.
2. In Render choose **New → Blueprint** and select the repo (it uses `render.yaml`).
3. In the Render dashboard set `MONGODB_URI`, `OPENWEATHER_API_KEY` and `CLIENT_ORIGIN` (your Render URL).
4. In Atlas **Network Access**, allow Render's outbound IPs (listed under the service's **Connect** menu), or `0.0.0.0/0` for a class project.
5. Run `npm run seed` once against the production database if it is a different one.

## AI assistance
Portions of this project were developed with help from Claude (Anthropic), an AI coding assistant, including code, debugging, deployment configuration and documentation. All code was reviewed, tested and is understood by me.

## Notes for evaluation
- "Use my location" needs HTTPS or `localhost` (a browser rule), so it works locally and on the deployed site but not over a LAN IP.
- The Spotify player needs a network connection to Spotify; everything else works without it.
- The live site is on Render's free plan, so the first visit after it has been idle can take 30–60 seconds to wake up.
- The app itself logs nothing to the browser console. Any console messages come from inside the embedded Spotify player (a third-party iframe).
- Running `npm test` covers mood classification, southern-hemisphere seasons, forecast grouping by local day and recipe scoring.
