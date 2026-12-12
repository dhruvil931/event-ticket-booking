import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchMyBookings, cancelBookingRequest } from '../api/bookingsApi.js';
import { formatEventDate, formatPrice, getErrorMessage } from '../utils/formatters.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import Skeleton from '../components/Skeleton.jsx';

const TABS = ['all', 'confirmed', 'cancelled'];

// Displays ticket-style booking cards with status filter tabs and cancellation dialogs.
export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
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

  const visibleBookings = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your confirmed and cancelled ticket passes.</p>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          {TABS.map((tab) => (
            <button key={tab} type="button" onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors duration-150 ${
                filter === tab ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-28 rounded-2xl" />)}</div>
      ) : visibleBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-4">
          <Ticket className="w-12 h-12 mx-auto text-indigo-500 animate-float" />
          <h3 className="text-lg font-bold">No {filter === 'all' ? '' : filter} bookings found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Explore upcoming events and reserve your seats.</p>
          <Link to="/"><Button>Browse Events</Button></Link>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleBookings.map((b, idx) => {
            const isConfirmed = b.status === 'confirmed';
            const canCancel = isConfirmed && new Date(b.event_date).getTime() > Date.now();
            return (
              <div key={b.id} style={{ animationDelay: `${Math.min(idx * 60, 400)}ms` }}
                className="animate-fade-up rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row overflow-hidden">
                <div className="p-5 flex-1 space-y-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-lg font-bold">{b.event_name}</h2>
                    <Badge variant={isConfirmed ? 'success' : 'neutral'}>{b.status}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 text-indigo-500" />{b.event_venue}</span>
                    <span className="inline-flex items-center gap-1.5"><Calendar className="w-4 h-4 text-indigo-500" />{formatEventDate(b.event_date)}</span>
                    <span className="inline-flex items-center gap-1.5"><Ticket className="w-4 h-4 text-indigo-500" />{b.tickets} ticket{b.tickets > 1 ? 's' : ''}</span>
                  </div>
                  <p className="text-xs text-slate-400">Booked on {formatEventDate(b.booked_at)}</p>
                </div>

                <div className="relative border-t sm:border-t-0 sm:border-l border-dashed border-slate-200 dark:border-slate-700 p-5 sm:w-44 flex sm:flex-col items-center sm:items-end justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40">
                  <span aria-hidden="true" className="hidden sm:block w-4 h-4 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 absolute -top-2 -left-2" />
                  <span aria-hidden="true" className="hidden sm:block w-4 h-4 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 absolute -bottom-2 -left-2" />
                  <span className="text-xl font-extrabold bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">{formatPrice(b.total_price)}</span>
                  {canCancel && (
                    <Button size="sm" variant="secondary" onClick={() => setTargetBooking(b)} className="!text-rose-600 dark:!text-rose-400">
                      <XCircle className="w-4 h-4" /> Cancel
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog isOpen={Boolean(targetBooking)} title="Cancel Booking?" message={`Cancel ${targetBooking?.tickets} ticket(s) for ${targetBooking?.event_name}?`} confirmLabel="Yes, Cancel" isBusy={cancelling} onCancel={() => setTargetBooking(null)} onConfirm={handleConfirmCancel} />
    </main>
  );
}
