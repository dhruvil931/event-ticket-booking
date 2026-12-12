import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import BookingModal from '../components/BookingModal.jsx';

const sampleEvent = {
  id: 5,
  name: 'Tech Conference',
  venue: 'Metro Hall',
  price: 50,
  seats_available: 3,
};

describe('BookingModal', () => {
  test('enforces stepper limits from 1 up to seats_available and updates live total price', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <BookingModal
        event={sampleEvent}
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={onConfirm}
        isSubmitting={false}
      />
    );

    const decreaseBtn = screen.getByRole('button', { name: /decrease tickets/i });
    const increaseBtn = screen.getByRole('button', { name: /increase tickets/i });

    expect(decreaseBtn).toBeDisabled();
    expect(increaseBtn).toBeEnabled();
    expect(screen.getByText('₹50.00')).toBeInTheDocument();

    await user.click(increaseBtn);
    await user.click(increaseBtn);

    expect(screen.getByTestId('ticket-count')).toHaveTextContent('3');
    expect(screen.getByText('₹150.00')).toBeInTheDocument();
    expect(increaseBtn).toBeDisabled();

    await user.click(decreaseBtn);
    expect(screen.getByTestId('ticket-count')).toHaveTextContent('2');
    expect(screen.getByText('₹100.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));
    expect(onConfirm).toHaveBeenCalledWith(5, 2);
  });

  test('disables Confirm button while submitting', () => {
    render(
      <BookingModal
        event={sampleEvent}
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        isSubmitting={true}
      />
    );

    expect(screen.getByRole('button', { name: /booking/i })).toBeDisabled();
  });
});
