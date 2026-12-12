import { useEffect, useState } from 'react';
import { Minus, Plus, Ticket } from 'lucide-react';
import { formatPrice } from '../utils/formatters.js';
import Modal from './Modal.jsx';
import Button from './Button.jsx';

// Displays a ticket-quantity stepper modal with live price and SVG confirmation checkmark.
export default function BookingModal({
  event,
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
  isSuccess = false,
}) {
  const [tickets, setTickets] = useState(1);

  useEffect(() => {
    setTickets(1);
  }, [event?.id, isOpen]);

  if (!event) return null;

  const maxSeats = Math.max(1, event.seats_available);
  const totalPrice = Number(event.price) * tickets;

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? undefined : onClose}
      subtitle="Reserve Tickets"
      title={event.name}
    >
      {isSuccess ? (
        <div className="py-6 text-center space-y-3">
          <svg className="w-16 h-16 mx-auto text-emerald-500" viewBox="0 0 52 52" fill="none">
            <circle cx="26" cy="26" r="24" stroke="currentColor" strokeWidth="3" className="opacity-25" />
            <path d="M15 27l7 7 15-15" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="animate-checkmark" />
          </svg>
          <p className="text-lg font-bold">Booking Confirmed!</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Reserved {tickets} ticket{tickets > 1 ? 's' : ''} for {event.name}.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="text-sm text-slate-500 dark:text-slate-400 -mt-2">{event.venue}</p>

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
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-700 active:scale-95 transition-transform duration-150"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span
                key={tickets}
                data-testid="ticket-count"
                className="w-8 text-center text-lg font-bold inline-block animate-pop"
              >
                {tickets}
              </span>
              <button
                type="button"
                aria-label="Increase tickets"
                disabled={tickets >= maxSeats || isSubmitting}
                onClick={() => setTickets((prev) => Math.min(maxSeats, prev + 1))}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-700 active:scale-95 transition-transform duration-150"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Total Price</span>
            <span className="text-2xl font-extrabold bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
              {formatPrice(totalPrice)}
            </span>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button variant="secondary" disabled={isSubmitting} onClick={onClose}>
              Cancel
            </Button>
            <Button loading={isSubmitting} onClick={() => onConfirm(event.id, tickets)}>
              <Ticket className="w-4 h-4" />
              {isSubmitting ? 'Booking...' : 'Confirm Booking'}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
