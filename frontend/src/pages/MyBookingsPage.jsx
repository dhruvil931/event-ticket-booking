import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchMyBookings, cancelBookingRequest } from '../api/bookingsApi.js';
import { getErrorMessage } from '../utils/formatters.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import TicketFlipCard from '../components/TicketFlipCard.jsx';
import Button from '../components/Button.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';
import Skeleton from '../components/Skeleton.jsx';

const TABS = ['upcoming', 'past', 'cancelled'];

// Displays realistic flippable QR ticket passes grouped by Upcoming, Past, and Cancelled.
export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('upcoming');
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

  const nowMs = Date.now();
  const visible = bookings.filter((b) => {
    if (tab === 'cancelled') return b.status === 'cancelled';
    const isUpcoming = new Date(b.event_date).getTime() > nowMs;
    return b.status === 'confirmed' && (tab === 'upcoming' ? isUpcoming : !isUpcoming);
  });

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Flip any ticket for your entry QR code, PDF print, or calendar export.</p>
        </div>
        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          {TABS.map((key) => (
            <button key={key} type="button" onClick={() => setTab(key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors duration-150 ${
                tab === key ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}>
              {key}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-44 rounded-2xl" />)}</div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-4">
          <Ticket className="w-12 h-12 mx-auto text-indigo-500 animate-float" />
          <h3 className="text-lg font-bold">No {tab} passes</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Explore upcoming events and reserve your seats.</p>
          <Link to="/events"><Button>Browse Events</Button></Link>
        </div>
      ) : (
        <div className="space-y-5">
          {visible.map((b, idx) => (
            <ScrollReveal key={b.id} variant="up" delay={Math.min(idx * 50, 150)}>
              <TicketFlipCard booking={b} index={idx} onCancelClick={setTargetBooking} />
            </ScrollReveal>
          ))}
        </div>
      )}

      <ConfirmDialog isOpen={Boolean(targetBooking)} title="Cancel Booking?" message={`Cancel ${targetBooking?.tickets} ticket(s) for ${targetBooking?.event_name}?`} confirmLabel="Yes, Cancel" isBusy={cancelling} onCancel={() => setTargetBooking(null)} onConfirm={handleConfirmCancel} />
    </main>
  );
}
