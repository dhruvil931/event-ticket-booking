import { useReveal } from '../hooks/useReveal.js';

// Reveals children once on scroll via CSS view() timeline with an IntersectionObserver fallback.
export default function ScrollReveal({ children, delay = 0, className = '' }) {
  const { ref, isRevealed } = useReveal(0.08);
  const cappedDelay = Math.min(delay, 240);

  return (
    <div
      ref={ref}
      style={cappedDelay > 0 ? { transitionDelay: `${cappedDelay}ms`, animationDelay: `${cappedDelay}ms` } : undefined}
      className={`reveal-obs ${isRevealed ? 'is-revealed' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
