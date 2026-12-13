// =============================================================================
// WeatherIcon: bold line icons (lucide) in a sticker tile, chosen from the
// OpenWeatherMap condition id. Replaces OWM's small bitmap icons.
// Condition ids: https://openweathermap.org/weather-conditions
// =============================================================================

import {
  Sun, Moon, CloudSun, CloudMoon, Cloud, Cloudy, CloudDrizzle, CloudRain,
  CloudLightning, CloudSnow, CloudFog, Tornado,
} from 'lucide-react';

// ---- Condition id → icon + tile colour ---------------------------------------------
function pick(id, night) {
  const g = Math.floor(id / 100);
  if (g === 2) return { Icon: CloudLightning, tone: 'storm' };
  if (g === 3) return { Icon: CloudDrizzle, tone: 'rain' };
  if (g === 5) return { Icon: CloudRain, tone: 'rain' };
  if (g === 6) return { Icon: CloudSnow, tone: 'snow' };
  if (id === 781) return { Icon: Tornado, tone: 'storm' };
  if (g === 7) return { Icon: CloudFog, tone: 'cloud' };
  if (id === 800) return night ? { Icon: Moon, tone: 'night' } : { Icon: Sun, tone: 'sun' };
  if (id === 801 || id === 802) return night ? { Icon: CloudMoon, tone: 'night' } : { Icon: CloudSun, tone: 'sun' };
  if (id === 803) return { Icon: Cloud, tone: 'cloud' };
  return { Icon: Cloudy, tone: 'cloud' };
}

// `icon` is the OWM icon code (e.g. "01n"); a trailing "n" means night.
export default function WeatherIcon({ conditionId, icon = '', size = 48, label }) {
  const { Icon, tone } = pick(conditionId, icon.endsWith('n'));
  return (
    <span className={`wx wx-${tone}`} style={{ '--wx-size': `${size}px` }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Icon size={size * 0.62} strokeWidth={2.25} aria-hidden />
    </span>
  );
}
