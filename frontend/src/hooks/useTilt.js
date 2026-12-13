import { useCallback, useEffect, useRef } from 'react';

// Applies GPU 3D tilt (max 10 deg) and glare via rAF CSS vars with smooth 500 ms return.
export function useTilt(maxDeg = 10) {
  const ref = useRef(null);
  const rafRef = useRef(null);

  const isDisabled = () => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const touchOnly = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches;
    const lite = document.documentElement.classList.contains('lite-mode');
    return Boolean(reduced || touchOnly || lite);
  };

  const onMouseEnter = useCallback(() => {
    if (ref.current && !isDisabled()) {
      ref.current.classList.add('is-tilting');
    }
  }, []);

  const onMouseMove = useCallback((e) => {
    const el = ref.current;
    if (!el || isDisabled()) return;

    const { clientX, clientY } = e;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      const rx = ((0.5 - py) * 2 * maxDeg).toFixed(2);
      const ry = ((px - 0.5) * 2 * maxDeg).toFixed(2);
      el.style.setProperty('--rx', `${rx}deg`);
      el.style.setProperty('--ry', `${ry}deg`);
      el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      el.style.setProperty('--glare', '1');
    });
  }, [maxDeg]);

  const onMouseLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const el = ref.current;
    if (!el) return;
    el.classList.remove('is-tilting');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--glare', '0');
  }, []);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  return { ref, tiltHandlers: { onMouseEnter, onMouseMove, onMouseLeave } };
}
