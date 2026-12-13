import { useEffect, useState } from 'react';

// Counts from 0 to target in 600 ms via requestAnimationFrame once active in view.
export function useCountUp(target, duration = 600, active = true) {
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

    let rafId;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * progress));
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration, active]);

  return value;
}
