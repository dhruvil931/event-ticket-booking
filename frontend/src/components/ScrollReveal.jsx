import { useEffect, useRef, useState } from 'react';

const HIDDEN_CLASS = {
  up: 'reveal-hidden-up',
  left: 'reveal-hidden-left',
  right: 'reveal-hidden-right',
  zoom: 'reveal-hidden-zoom',
};

// Reveals children smoothly once when scrolled into view using GPU-only transform & opacity transitions.
export default function ScrollReveal({ children, variant = 'up', delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const node = ref.current;
    if (!node || visible || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.unobserve(node);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  const hiddenClass = HIDDEN_CLASS[variant] || HIDDEN_CLASS.up;

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${Math.min(delay, 240)}ms` } : undefined}
      className={`reveal-base ${visible ? 'reveal-visible' : hiddenClass} ${className}`}
    >
      {children}
    </div>
  );
}
