import { useReveal } from '../hooks/useReveal.js';

// Reveals children once on scroll using CSS --dur-reveal / --stagger variables.
export default function ScrollReveal({ children, index = 0, className = '' }) {
  const { ref, isRevealed } = useReveal(0.08);

  return (
    <div
      ref={ref}
      style={index > 0 ? { '--i': index } : undefined}
      className={`reveal-obs ${isRevealed ? 'is-revealed' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
