import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

// Displays a floating back-to-top button driven by its own sentinel without re-rendering parent layout.
export default function BackToTop({ sentinelRef }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = sentinelRef?.current;
    if (!target || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting));
    obs.observe(target);
    return () => obs.disconnect();
  }, [sentinelRef]);

  const scrollUp = () => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={scrollUp}
      className={`no-print fixed bottom-20 md:bottom-6 right-5 z-40 p-3 rounded-full brand-gradient text-white shadow-lifted border border-white/20 transition-[opacity,transform] duration-150 ${
        visible ? 'opacity-100 translate-y-0 pointer-events-auto hover:-translate-y-1' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}
