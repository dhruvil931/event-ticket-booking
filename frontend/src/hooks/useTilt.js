import { useCallback, useEffect, useRef } from 'react';

// Applies GPU 3D tilt (max 8 deg) via rAF CSS vars on desktop only, skipping <1 px jitter.
export function useTilt(maxDeg = 8) {
  const ref = useRef(null);
  const rafRef = useRef(0);
  const lastRef = useRef({ x: -1, y: -1 });

  const isDisabled = () => {
    if (window.innerWidth < 1024) return true;
    if (document.documentElement.classList.contains('lite')) return true;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const touchOnly = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches;
    return Boolean(reduced || touchOnly);
  };

  const onMouseEnter = useCallback(() => {
    lastRef.current = { x: -1, y: -1 };
    if (ref.current && !isDisabled()) ref.current.style.willChange = 'transform';
  }, []);

  const onMouseMove = useCallback((e) => {
    const el = ref.current;
    if (!el || isDisabled()) return;
    const { clientX, clientY } = e;
    if (Math.abs(clientX - lastRef.current.x) < 1 && Math.abs(clientY - lastRef.current.y) < 1) return;
    lastRef.current = { x: clientX, y: clientY };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      el.style.setProperty('--rx', `${((0.5 - py) * 2 * maxDeg).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${((px - 0.5) * 2 * maxDeg).toFixed(2)}deg`);
      el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      el.style.setProperty('--glare', '1');
    });
  }, [maxDeg]);

  const onMouseLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--glare', '0');
    el.style.willChange = '';
  }, []);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  return { ref, tiltHandlers: { onMouseEnter, onMouseMove, onMouseLeave } };
}
