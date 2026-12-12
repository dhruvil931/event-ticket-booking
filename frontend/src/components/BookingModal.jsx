import { useEffect, useState } from 'react';
import { Minus, Plus, X, Ticket } from 'lucide-react';
import { formatPrice } from '../utils/formatters.js';

// Displays a ticket-quantity stepper modal with live price calculation before booking.
export default function BookingModal({ event, isOpen, onClose, onConfirm, isSubmitting }) {
  const [tickets, setTickets] = useState(1);

  useEffect(() => {
    setTickets(1);
  }, [event?.id, isOpen]);

  if (!isOpen || !event) return null;

  const maxSeats = Math.max(1, event.seats_available);
  const totalPrice = Number(event.price) * tickets;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Reserve Tickets
            </p>
            <h2 className="mt-1 text-xl font-bold">{event.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{event.venue}</p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Tickets</span>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {event.seats_available} seats available
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Decrease tickets"
              disabled={tickets <= 1 || isSubmitting}
              onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-700 transition"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span data-testid="ticket-count" className="w-8 text-center text-lg font-bold">
              {tickets}
            </span>
            <button
              type="button"
              aria-label="Increase tickets"
              disabled={tickets >= maxSeats || isSubmitting}
              onClick={() => setTickets((prev) => Math.min(maxSeats, prev + 1))}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-700 transition"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400">Total Price</span>
          <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {formatPrice(totalPrice)}
          </span>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onConfirm(event.id, tickets)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:opacity-95 disabled:opacity-60 transition shadow-sm"
          >
            <Ticket className="w-4 h-4" />
            {isSubmitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </div>
    </div>
  );
}
