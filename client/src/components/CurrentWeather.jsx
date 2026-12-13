// =============================================================================
// CurrentWeather: the big "right now" card (temperature, conditions, stats)
// =============================================================================

import { Wind, Droplets, Sunrise, Sunset, Thermometer } from 'lucide-react';
import { fmtTemp, fmtWind, fmtClock } from '../lib/format.js';
import WeatherIcon from './WeatherIcon.jsx';

// `actions` is rendered under the stats (App passes the Share button).
export default function CurrentWeather({ location, current: cur, mood, season, unit, actions }) {
  return (
    <section className="card card-hero now" aria-label="Current weather">
      {/* ---- Location & temperature ---- */}
      <div>
        <div className="badges">
          <span className="badge badge-accent">{mood}</span>
          {season && <span className="badge">{season}</span>}
        </div>
        <h2 className="title"><span className="hl">{location.name}</span></h2>
        <p className="sub">{[location.region, location.country].filter(Boolean).join(', ')}</p>
        <div className="temp">{fmtTemp(cur.tempC, unit)}<span>{unit}</span></div>
        <p className="desc">{cur.description}, feels like {fmtTemp(cur.feelsLikeC, unit)}</p>
      </div>
      <div className="float"><WeatherIcon conditionId={cur.conditionId} icon={cur.icon} size={120} label={cur.description} /></div>

      {/* ---- Stats ---- */}
      <ul className="stats">
        <li><Droplets size={16} aria-hidden /> Humidity <b>{cur.humidity}%</b></li>
        <li><Wind size={16} aria-hidden /> Wind <b>{fmtWind(cur.windMs, unit)}</b></li>
        {cur.sunrise && <li><Sunrise size={16} aria-hidden /> Sunrise <b>{fmtClock(cur.sunrise, cur.timezoneOffset)}</b></li>}
        {cur.sunset && <li><Sunset size={16} aria-hidden /> Sunset <b>{fmtClock(cur.sunset, cur.timezoneOffset)}</b></li>}
        <li><Thermometer size={16} aria-hidden /> Feels like <b>{fmtTemp(cur.feelsLikeC, unit)}</b></li>
      </ul>
      {actions && <div className="now-actions">{actions}</div>}
    </section>
  );
}
