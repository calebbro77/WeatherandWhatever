// =============================================================================
// Forecast: five clickable day cards plus a detail panel (with the hourly
// chart) for the selected day
// =============================================================================

import { useEffect, useState } from 'react';
import { CloudRain } from 'lucide-react';
import { fmtTemp, dayName } from '../lib/format.js';
import WeatherIcon from './WeatherIcon.jsx';
import HourlyChart from './HourlyChart.jsx';

export default function Forecast({ days, unit }) {
  const [selected, setSelected] = useState(0);
  useEffect(() => setSelected(0), [days]); // new city → back to the first day
  const day = days[selected];

  return (
    <section aria-labelledby="fc">
      <h2 id="fc" className="section-title"><span className="hl">5-day forecast</span></h2>

      {/* ---- Day picker ---- */}
      <div className="forecast" role="tablist" aria-label="Choose a day">
        {days.map((d, i) => (
          <button
            key={d.date} role="tab" aria-selected={i === selected} aria-controls="day-detail"
            className="card card-click day" onClick={() => setSelected(i)}
          >
            <span className="day-name">{i === 0 ? 'Today' : dayName(d.date)}</span>
            <WeatherIcon conditionId={d.conditionId} icon={d.icon} size={48} />
            <span className="day-temps"><b>{fmtTemp(d.maxC, unit)}</b> {fmtTemp(d.minC, unit)}</span>
          </button>
        ))}
      </div>

      {/* ---- Selected day detail ---- */}
      {day && (
        <div id="day-detail" role="tabpanel" className="card detail" key={day.date}>
          <div className="detail-head">
            <WeatherIcon conditionId={day.conditionId} icon={day.icon} size={64} />
            <div className="detail-body">
              <h3>{new Date(`${day.date}T12:00:00Z`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })}</h3>
              <p className="desc">{day.description}</p>
              <p>High <b>{fmtTemp(day.maxC, unit)}</b> · Low <b>{fmtTemp(day.minC, unit)}</b></p>
              <div className="meter" aria-label={`${Math.round(day.pop * 100)}% chance of precipitation`}>
                <CloudRain size={16} aria-hidden />
                <span className="meter-track"><span className="meter-fill" style={{ width: `${Math.round(day.pop * 100)}%` }} /></span>
                <b>{Math.round(day.pop * 100)}%</b>
              </div>
              {day.partial && <p className="note">Partial day: forecast covers only part of this date.</p>}
            </div>
          </div>
          <HourlyChart hours={day.hours} unit={unit} />
        </div>
      )}
    </section>
  );
}
