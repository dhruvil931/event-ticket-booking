import { Minus, Plus, Ticket } from 'lucide-react';
import { formatPrice } from '../utils/formatters.js';
import Button from './Button.jsx';

// Displays the sticky ticket stepper and live total booking panel on Event Details.
export default function EventBookingPanel({
  event,
  tickets,
  onTicketsChange,
  canBook,
  hasStarted,
  isSoldOut,
  bookingBusy,
  onBook,
}) {
  const maxSeats = Math.max(1, event.seats_available);

  return (
    <aside className="lg:sticky lg:top-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-md space-y-5">
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-slate-500 dark:text-slate-400">Price per ticket</span>
        <span className="text-2xl font-extrabold">{event.price === 0 ? 'Free' : formatPrice(event.price)}</span>
      </div>

      <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl">
        <span className="text-sm font-semibold">Tickets</span>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Decrease tickets" disabled={!canBook || tickets <= 1 || bookingBusy}
            onClick={() => onTicketsChange(Math.max(1, tickets - 1))}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 active:scale-95 transition-transform duration-150">
            <Minus className="w-4 h-4" />
          </button>
          <span key={tickets} className="w-6 text-center font-bold animate-pop">{tickets}</span>
          <button type="button" aria-label="Increase tickets" disabled={!canBook || tickets >= maxSeats || bookingBusy}
            onClick={() => onTicketsChange(Math.min(maxSeats, tickets + 1))}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 active:scale-95 transition-transform duration-150">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
        <span className="text-sm text-slate-500">Total</span>
        <span className="text-2xl font-extrabold bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
          {formatPrice(event.price * tickets)}
        </span>
      </div>

      <Button className="w-full" disabled={!canBook} loading={bookingBusy} onClick={onBook}>
        <Ticket className="w-4 h-4" />
        {hasStarted ? 'Event started' : isSoldOut ? 'Sold out' : bookingBusy ? 'Booking...' : 'Book Now'}
      </Button>
    </aside>
  );
}
