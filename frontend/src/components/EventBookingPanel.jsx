import { Minus, Plus, Ticket } from 'lucide-react';
import { formatPrice } from '../utils/formatters.js';
import Button from './Button.jsx';

// Displays the sticky ticket stepper and live total booking panel on Event Details.
export default function EventBookingPanel({
  event, tickets, onTicketsChange, canBook, hasStarted, isSoldOut, bookingBusy, onBook,
}) {
  const maxSeats = Math.max(1, event.seats_available);

  return (
    <aside className="lg:sticky lg:top-24 rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-medium space-y-5">
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-[var(--text-muted)]">Price per ticket</span>
        <span className="font-num text-2xl font-extrabold text-[var(--accent)]">
          {event.price === 0 ? 'Free' : formatPrice(event.price)}
        </span>
      </div>

      <div className="flex items-center justify-between bg-[var(--surface-2)] border border-[var(--border)] p-3.5 rounded-xl">
        <span className="text-sm font-semibold">Tickets</span>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Decrease tickets" disabled={!canBook || tickets <= 1 || bookingBusy}
            onClick={() => onTicketsChange(Math.max(1, tickets - 1))}
            className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] disabled:opacity-40 active:scale-95 transition-transform duration-fast ease-smooth">
            <Minus className="w-4 h-4" />
          </button>
          <span key={tickets} className="font-num w-6 text-center font-bold animate-pop">{tickets}</span>
          <button type="button" aria-label="Increase tickets" disabled={!canBook || tickets >= maxSeats || bookingBusy}
            onClick={() => onTicketsChange(Math.min(maxSeats, tickets + 1))}
            className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] disabled:opacity-40 active:scale-95 transition-transform duration-fast ease-smooth">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
        <span className="text-sm text-[var(--text-muted)]">Total</span>
        <span className="font-num text-2xl font-extrabold text-[var(--primary)]">{formatPrice(event.price * tickets)}</span>
      </div>

      <Button variant={canBook ? 'accent' : 'secondary'} className="w-full" disabled={!canBook} loading={bookingBusy} onClick={onBook}>
        <Ticket className="w-4 h-4" />
        {hasStarted ? 'Event started' : isSoldOut ? 'Sold out' : bookingBusy ? 'Booking...' : 'Book Now'}
      </Button>
    </aside>
  );
}
