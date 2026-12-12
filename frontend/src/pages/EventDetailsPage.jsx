import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Heart, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchEventById, searchEvents } from '../api/eventsApi.js';
import { bookTicketsRequest } from '../api/bookingsApi.js';
import { CATEGORY_STYLES, formatEventDate, getErrorMessage } from '../utils/formatters.js';
import { useFavorites } from '../hooks/useFavorites.js';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import EventCard from '../components/EventCard.jsx';
import EventBookingPanel from '../components/EventBookingPanel.jsx';
import Skeleton from '../components/Skeleton.jsx';

// Formats remaining time until an event as "Xd Yh Zm", updated minute-by-minute.
function formatCountdown(isoString, nowMs) {
  const diffMs = new Date(isoString).getTime() - nowMs;
  if (diffMs <= 0) return 'Event has started';
  const totalMins = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMins / 1440);
  const hours = Math.floor((totalMins % 1440) / 60);
  return `Starts in ${days}d ${hours}h ${totalMins % 60}m`;
}

// Displays full event details, minute countdown, sticky booking panel, and related events.
export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState(1);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now);
  const { favoriteIds, toggleFavorite } = useFavorites();

  const loadDetails = useCallback(async (signal) => {
    setLoading(true);
    try {
      const ev = await fetchEventById(id, signal);
      setEvent(ev);
      setTickets(1);
      const sameCategory = await searchEvents({ category: ev.category }, signal);
      setRelated(sameCategory.filter((item) => item.id !== ev.id).slice(0, 3));
    } catch (err) {
      if (err?.code !== 'ERR_CANCELED' && err?.name !== 'CanceledError') setEvent(null);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    loadDetails(controller.signal);
    return () => controller.abort();
  }, [loadDetails]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleBook = async () => {
    setBookingBusy(true);
    try {
      await bookTicketsRequest(event.id, tickets);
      toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''}!`);
      await loadDetails();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Booking failed'));
    } finally {
      setBookingBusy(false);
    }
  };

  if (loading) return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Skeleton className="h-56 rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6"><Skeleton className="h-56 lg:col-span-2 rounded-2xl" /><Skeleton className="h-56 rounded-2xl" /></div>
    </main>
  );

  if (!event) return (
    <main className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
      <h1 className="text-2xl font-extrabold">Event not found</h1>
      <Link to="/events"><Button variant="secondary">Back to Events</Button></Link>
    </main>
  );

  const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.concert;
  const hasStarted = new Date(event.date_time).getTime() <= nowMs;
  const isSoldOut = event.seats_available <= 0;
  const ratio = Math.max(0, Math.min(1, event.seats_available / Math.max(1, event.total_seats || 1)));
  const isFav = favoriteIds.has(event.id);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <Link to="/events" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600">
        <ArrowLeft className="w-4 h-4" /> Back to Events
      </Link>

      <section className={`rounded-2xl bg-gradient-to-r ${style.gradient} p-7 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row sm:items-end justify-between gap-4`}>
        <div className="space-y-3">
          <div className="flex items-center gap-2"><Badge variant="glass">{style.label}</Badge><span className="text-xs font-mono opacity-85">{event.code}</span></div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{event.name}</h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/90">
            <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4" />{event.venue}</span>
            <span className="inline-flex items-center gap-1.5"><Calendar className="w-4 h-4" />{formatEventDate(event.date_time)}</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4" />{formatCountdown(event.date_time, nowMs)}</span>
          </div>
        </div>
        <button type="button" aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'} onClick={() => toggleFavorite(event.id)}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950/30 hover:bg-slate-950/45 text-sm font-semibold active:scale-95 transition-transform duration-150">
          <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-400 text-rose-400' : 'text-white'}`} /> {isFav ? 'Saved' : 'Save'}
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5 shadow-sm">
          <h2 className="text-xl font-bold">Availability &amp; Venue Info</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Live {style.label.toLowerCase()} hosted at <span className="font-semibold">{event.venue}</span>. Tickets include instant confirmation and QR check-in.
          </p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-medium">
              <span>{event.seats_available} of {event.total_seats} seats remaining</span>
              {event.seats_available > 0 && event.seats_available <= 10 && <Badge variant="warning" pulse>Only {event.seats_available} left!</Badge>}
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div style={{ transform: `scaleX(${ratio})` }} className="h-full w-full origin-left transition-transform duration-200 bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-full" />
            </div>
          </div>
        </div>

        <EventBookingPanel event={event} tickets={tickets} onTicketsChange={setTickets} canBook={!hasStarted && !isSoldOut} hasStarted={hasStarted} isSoldOut={isSoldOut} bookingBusy={bookingBusy} onBook={handleBook} />
      </div>

      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold">More {style.label} Events</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item, idx) => <EventCard key={item.id} event={item} index={idx} isFavorited={favoriteIds.has(item.id)} onToggleFavorite={toggleFavorite} onBook={() => navigate(`/events/${item.id}`)} />)}
          </div>
        </section>
      )}
    </main>
  );
}
