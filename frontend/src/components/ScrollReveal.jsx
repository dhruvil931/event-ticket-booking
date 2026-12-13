import { useReveal } from '../hooks/useReveal.js';

// Reveals children once on scroll via CSS view() or DOM class without React re-renders.
export default function ScrollReveal({ children, delay = 0, className = '' }) {
  const { ref } = useReveal(0.05);
  const cappedDelay = Math.min(delay, 120);

  return (
    <div
      ref={ref}
      style={cappedDelay > 0 ? { transitionDelay: `${cappedDelay}ms`, animationDelay: `${cappedDelay}ms` } : undefined}
      className={`reveal-obs ${className}`.trim()}
    >
      {children}
    </div>
  );
}
