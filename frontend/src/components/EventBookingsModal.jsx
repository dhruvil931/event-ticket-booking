import { formatEventDate, formatPrice } from '../utils/formatters.js';
import Badge from './Badge.jsx';
import Modal from './Modal.jsx';

// Displays a modal listing all bookings made for a selected event.
export default function EventBookingsModal({ event, bookings, onClose }) {
  const eventBookings = event ? bookings.filter((b) => b.event_id === event.id) : [];

  return (
    <Modal isOpen={Boolean(event)} onClose={onClose} maxWidth="max-w-lg" subtitle="Event Bookings" title={event?.name}>
      {eventBookings.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">No bookings recorded for this event yet.</p>
      ) : (
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {eventBookings.map((b) => (
            <div key={b.id} className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 flex items-center justify-between gap-3 text-sm">
              <div className="min-w-0">
                <p className="font-semibold truncate">{b.user_name} <span className="text-xs font-normal text-slate-400">({b.user_email})</span></p>
                <p className="text-xs text-slate-400">{b.tickets} ticket(s) · {formatEventDate(b.booked_at)}</p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="font-bold">{formatPrice(b.total_price)}</span>
                <Badge variant={b.status === 'confirmed' ? 'success' : 'neutral'}>{b.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
