import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import EventCard from '../components/EventCard.jsx';

const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

const baseEvent = {
  id: 1,
  code: 'CON-101',
  name: 'Midnight Jazz Night',
  venue: 'Blue Note Hall',
  category: 'concert',
  date_time: futureIso,
  price: 45,
  total_seats: 100,
  seats_available: 8,
};

describe('EventCard', () => {
  test('renders event details and low-seat warning when 10 or fewer seats remain', async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();

    render(
      <MemoryRouter>
        <EventCard event={baseEvent} onBook={onBook} />
      </MemoryRouter>
    );

    expect(screen.getByText('Midnight Jazz Night')).toBeInTheDocument();
    expect(screen.getByText('Blue Note Hall')).toBeInTheDocument();
    expect(screen.getByText(/8 seats left/i)).toBeInTheDocument();

    const bookButton = screen.getByRole('button', { name: /book/i });
    expect(bookButton).toBeEnabled();
    await user.click(bookButton);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  test('disables Book button and shows "Sold out" when seats_available is 0', () => {
    render(
      <MemoryRouter>
        <EventCard event={{ ...baseEvent, seats_available: 0 }} onBook={vi.fn()} />
      </MemoryRouter>
    );

    const button = screen.getByRole('button', { name: /sold out/i });
    expect(button).toBeDisabled();
  });

  test('disables Book button and shows "Started" when event date_time is in the past', () => {
    render(
      <MemoryRouter>
        <EventCard event={{ ...baseEvent, date_time: pastIso }} onBook={vi.fn()} />
      </MemoryRouter>
    );

    const button = screen.getByRole('button', { name: /started/i });
    expect(button).toBeDisabled();
  });
});
