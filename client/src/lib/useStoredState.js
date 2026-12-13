// =============================================================================
// useStoredState: useState that also saves to localStorage, so choices like
// °C/°F, the last city and recent searches survive a page reload
// =============================================================================

import { useEffect, useState } from 'react';

export function useStoredState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(`ww:${key}`);
      return saved === null ? initial : JSON.parse(saved);
    } catch {
      return initial; // storage blocked or corrupt: fall back quietly
    }
  });

  useEffect(() => {
    try { localStorage.setItem(`ww:${key}`, JSON.stringify(value)); } catch { /* storage full or blocked */ }
  }, [key, value]);

  return [value, setValue];
}
