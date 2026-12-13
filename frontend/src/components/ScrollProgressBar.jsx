import { useEffect, useRef } from 'react';

// Renders a fixed 2px top scroll progress bar updated via rAF without React state re-renders.
export default function ScrollProgressBar() {
  const barRef = useRef(null);

  useEffect(() => {
    let frameId = 0;

    const update = () => {
      frameId = 0;
      const el = barRef.current;
      if (!el) return;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      el.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!frameId) frameId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div aria-hidden="true" className="fixed top-0 left-0 right-0 h-0.5 z-50 pointer-events-none">
      <div
        ref={barRef}
        style={{ transform: 'scaleX(0)' }}
        className="h-full w-full origin-left bg-gradient-to-r from-indigo-600 via-blue-500 to-amber-400"
      />
    </div>
  );
}
