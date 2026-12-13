import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import ScrollReveal from '../components/ScrollReveal.jsx';
import ScrollProgressBar from '../components/ScrollProgressBar.jsx';
import Modal from '../components/Modal.jsx';
import { usePerformanceMode } from '../hooks/usePerformanceMode.js';

function LiteProbe() {
  usePerformanceMode();
  return <span>lite-probe</span>;
}

describe('Scroll & 3D Accessibility Primitives', () => {
  test('ScrollReveal renders content visibly when IntersectionObserver is absent', () => {
    render(
      <ScrollReveal delay={80}>
        <p>Reveal content ready</p>
      </ScrollReveal>
    );
    expect(screen.getByText('Reveal content ready')).toBeInTheDocument();
  });

  test('ScrollProgressBar renders CSS scroll-driven progress element without JS listeners', () => {
    const { container } = render(<ScrollProgressBar />);
    expect(container.querySelector('.css-scroll-progress')).toBeInTheDocument();
  });

  test('Modal calls onClose on Escape and keeps dialog role accessible', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal isOpen={true} onClose={onClose} title="Ticket Modal">
        <button type="button">Action</button>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('usePerformanceMode toggles lite class on low-core devices', () => {
    const orig = Object.getOwnPropertyDescriptor(navigator, 'hardwareConcurrency');
    Object.defineProperty(navigator, 'hardwareConcurrency', { value: 2, configurable: true });
    render(<LiteProbe />);
    expect(document.documentElement.classList.contains('lite')).toBe(true);
    if (orig) Object.defineProperty(navigator, 'hardwareConcurrency', orig);
    document.documentElement.classList.remove('lite');
  });
});
