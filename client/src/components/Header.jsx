// =============================================================================
// Header: sticker-stack title, tagline, light/dark toggle and °C / °F toggle
// =============================================================================

import { Moon, Sun } from 'lucide-react';

export default function Header({ unit, onUnitChange, theme, onThemeChange }) {
  const dark = theme === 'dark';
  return (
    <header className="top">
      <div>
        {/* Each word is its own tilted "sticker"; the h1 still reads as one phrase. */}
        <h1 className="stickers" aria-label="Weather & Whatever">
          <span className="sticker sticker-sun" aria-hidden>Weather</span>
          <span className="sticker sticker-ink" aria-hidden>&amp;</span>
          <span className="sticker sticker-paper" aria-hidden>Whatever</span>
        </h1>
        <p className="tagline">Your forecast. Your food. Your soundtrack.</p>
      </div>

      <div className="top-actions">
        {/* ---- Theme toggle ---- */}
        <button
          className="btn btn-icon" onClick={() => onThemeChange(dark ? 'light' : 'dark')}
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}
        >
          {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
        </button>

        {/* ---- Unit toggle ---- */}
        <div className="segmented" role="group" aria-label="Temperature unit">
          {['C', 'F'].map((u) => (
            <button key={u} className="btn" aria-pressed={unit === u} onClick={() => onUnitChange(u)}>°{u}</button>
          ))}
        </div>
      </div>
    </header>
  );
}
