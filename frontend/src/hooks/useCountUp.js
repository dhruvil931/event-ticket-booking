import { useEffect, useState } from 'react';

// Counts from 0 to target with ease-out timing scaled by the master --speed CSS variable.
export function useCountUp(target, active = true) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setValue(target);
      return undefined;
    }
    if (!active || target === 0) {
      setValue(active ? target : 0);
      return undefined;
    }

    const raw = getComputedStyle(document.documentElement).getPropertyValue('--speed');
    const speed = Number.parseFloat(raw) || 1;
    const duration = 1400 * speed;

    let rafId;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, active]);

  return value;
}
