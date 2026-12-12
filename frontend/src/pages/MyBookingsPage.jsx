import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchMyBookings, cancelBookingRequest } from '../api/bookingsApi.js';
import { formatEventDate, formatPrice, getErrorMessage } from '../utils/formatters.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

// Displays the signed-in user's booking history with cancellation controls for active upcoming passes.
export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [targetBooking, setTargetBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    try {
      setBookings(await fetchMyBookings());
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load bookings'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleConfirmCancel = async () => {
    if (!targetBooking) return;
    setCancelling(true);
    try {
      await cancelBookingRequest(targetBooking.id);
      toast.success('Booking cancelled and seats returned.');
      setTargetBooking(null);
      await loadBookings();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not cancel booking'));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">My Bookings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your confirmed and cancelled ticket passes.</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-3">
          <Ticket className="w-10 h-10 mx-auto text-slate-400" />
          <h3 className="text-lg font-bold">No bookings yet</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Explore upcoming events and reserve your first seats.</p>
          <Link to="/" className="inline-block px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white">
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const isConfirmed = b.status === 'confirmed';
            const canCancel = isConfirmed && new Date(b.event_date).getTime() > Date.now();
            return (
              <div key={b.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-lg font-bold">{b.event_name}</h2>
                    <span className={`text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                      isConfirmed ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 text-indigo-500" />{b.event_venue}</span>
                    <span className="inline-flex items-center gap-1.5"><Calendar className="w-4 h-4 text-indigo-500" />{formatEventDate(b.event_date)}</span>
                    <span className="inline-flex items-center gap-1.5"><Ticket className="w-4 h-4 text-indigo-500" />{b.tickets} ticket{b.tickets > 1 ? 's' : ''}</span>
                  </div>
                  <p className="text-xs text-slate-400">Booked on {formatEventDate(b.booked_at)}</p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                  <span className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">{formatPrice(b.total_price)}</span>
                  {canCancel && (
                    <button type="button" onClick={() => setTargetBooking(b)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition">
                      <XCircle className="w-4 h-4" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(targetBooking)}
        title="Cancel Booking?"
        message={`Cancel ${targetBooking?.tickets} ticket(s) for ${targetBooking?.event_name}?`}
        confirmLabel="Yes, Cancel"
        isBusy={cancelling}
        onCancel={() => setTargetBooking(null)}
        onConfirm={handleConfirmCancel}
      />
    </main>
  );
}
