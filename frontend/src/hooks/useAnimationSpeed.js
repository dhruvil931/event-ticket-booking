import { useState } from 'react';

export const SPEED_OPTIONS = [
  { key: '1.3', label: 'Relaxed (1.3)' },
  { key: '1', label: 'Normal (1)' },
  { key: '0.7', label: 'Snappy (0.7)' },
];

// Reads and updates the master --speed CSS variable persisted in localStorage.
export function useAnimationSpeed() {
  const [speed, setSpeedState] = useState(() => localStorage.getItem('animSpeed') || '1');

  const setSpeed = (next) => {
    setSpeedState(next);
    localStorage.setItem('animSpeed', next);
    document.documentElement.style.setProperty('--speed', next);
  };

  return { speed, setSpeed };
}
