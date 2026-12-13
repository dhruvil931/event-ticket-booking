import { useState } from 'react';
import { useReveal } from '../hooks/useReveal.js';

// Reveals children cleanly on scroll without ever hiding initial content at opacity 0.
export default function ScrollReveal({ children, delay = 0, className = '' }) {
  const { ref, isRevealed } = useReveal(0.05);
  const [settled, setSettled] = useState(false);
  const cappedDelay = Math.min(delay, 120);
  const activeClass = settled ? '' : `reveal-obs ${isRevealed ? 'is-revealed' : ''}`;

  return (
    <div
      ref={ref}
      onTransitionEnd={() => setSettled(true)}
      onAnimationEnd={() => setSettled(true)}
      style={!settled && cappedDelay > 0 ? { transitionDelay: `${cappedDelay}ms`, animationDelay: `${cappedDelay}ms` } : undefined}
      className={`${activeClass} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
