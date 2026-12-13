import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Music, Search, ShieldCheck, Trophy, Theater, Mic2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchEvents } from '../api/eventsApi.js';
import { bookTicketsRequest } from '../api/bookingsApi.js';
import { CATEGORY_STYLES, getErrorMessage } from '../utils/formatters.js';
import { useCountUp } from '../hooks/useCountUp.js';
import { useFavorites } from '../hooks/useFavorites.js';
import Hero3D from '../components/Hero3D.jsx';
import EventCard from '../components/EventCard.jsx';
import EventSkeletonGrid from '../components/EventSkeletonGrid.jsx';
import BookingModal from '../components/BookingModal.jsx';
import HomeSections from '../components/HomeSections.jsx';
import HomeFaqCta from '../components/HomeFaqCta.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';

const CATEGORY_TILES = [
  { key: 'concert', icon: Music, desc: 'Live tours, arenas & rooftop sets' },
  { key: 'conference', icon: Mic2, desc: 'Tech talks, workshops & summits' },
  { key: 'sports', icon: Trophy, desc: 'Derbies, finals & championship cups' },
  { key: 'theatre', icon: Theater, desc: 'Stage plays, musicals & improv' },
];

// Displays the full-bleed Home landing page with upper-text hero, trending events, categories, and FAQ.
export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const { favoriteIds, toggleFavorite } = useFavorites();

  const loadFeatured = async () => {
    setLoading(true);
    try { setEvents(await fetchEvents()); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load featured events')); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadFeatured(); }, []);

  const featured = [...events].filter((e) => e.seats_available > 0).sort((a, b) => a.seats_available - b.seats_available).slice(0, 3);
  const comingSoon = events.slice(0, 3);
  const ticketsBooked = events.reduce((s, e) => s + Math.max(0, e.total_seats - e.seats_available), 0);
  const countEvents = useCountUp(events.length);
  const countBooked = useCountUp(ticketsBooked);
  const countUsers = useCountUp(Math.max(12, Math.round(ticketsBooked * 0.6)));

  const handleConfirm = async (eventId, tickets) => {
    setBookingBusy(true);
    try {
      const booking = await bookTicketsRequest(eventId, tickets);
      toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''}!`);
      setConfirmedBooking(booking);
      await loadFeatured();
    } catch (err) { toast.error(getErrorMessage(err, 'Booking failed')); }
    finally { setBookingBusy(false); }
  };

  return (
    <main>
      <Hero3D stats={{ events: countEvents, booked: countBooked, users: countUsers }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        <ScrollReveal variant="up" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold inline-flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5"><span className="animate-live-ping absolute inline-flex h-full w-full rounded-full bg-rose-500" /><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" /></span>
                Trending &amp; Filling Fast
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Events with the fewest seats remaining.</p>
            </div>
            <Link to="/events" className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">View all <ArrowRight className="w-4 h-4" /></Link>
          </div>
          {loading ? <EventSkeletonGrid /> : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featured.map((ev, idx) => <EventCard key={ev.id} event={ev} index={idx} isFavorited={favoriteIds.has(ev.id)} onToggleFavorite={toggleFavorite} onBook={setSelectedEvent} />)}
            </div>
          )}
        </ScrollReveal>

        <ScrollReveal variant="up" className="space-y-4">
          <h2 className="text-2xl font-extrabold">Browse by Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORY_TILES.map(({ key, icon: Icon, desc }, idx) => {
              const style = CATEGORY_STYLES[key];
              return (
                <ScrollReveal key={key} variant="zoom" delay={idx * 60}>
                  <Link to={`/events?category=${key}`} className="group relative overflow-hidden rounded-2xl p-6 min-h-[168px] text-white bg-slate-900 shadow-md hover:shadow-xl hover:-translate-y-1 transition-transform duration-150 flex flex-col justify-end">
                    <img src={style.image} alt={style.label} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20" />
                    <div className="relative z-10 space-y-1.5">
                      <Icon className="w-6 h-6 text-amber-300 animate-float-gentle" /><h3 className="text-lg font-extrabold">{style.label}</h3><p className="text-xs text-slate-200">{desc}</p>
                    </div>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </ScrollReveal>

        <ScrollReveal variant="up" className="space-y-4">
          <div className="flex items-center justify-between">
            <div><h2 className="text-2xl font-extrabold">Coming Up Soon</h2><p className="text-sm text-slate-500 dark:text-slate-400">Next scheduled live events on the calendar.</p></div>
            <Link to="/calendar" className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Open calendar <ArrowRight className="w-4 h-4" /></Link>
          </div>
          {loading ? <EventSkeletonGrid /> : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {comingSoon.map((ev, idx) => <EventCard key={`soon-${ev.id}`} event={ev} index={idx} isFavorited={favoriteIds.has(ev.id)} onToggleFavorite={toggleFavorite} onBook={setSelectedEvent} />)}
            </div>
          )}
        </ScrollReveal>

        <HomeSections events={events} />

        <ScrollReveal variant="up">
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-7 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Search, title: '1. Search', text: 'Filter upcoming events by venue, category, date, or price.' },
              { icon: ShieldCheck, title: '2. Book', text: 'Reserve seats atomically in one transaction with zero overselling.' },
              { icon: CheckCircle2, title: '3. Get Your Ticket', text: 'Download your QR pass or add the event straight to your calendar.' },
            ].map(({ icon: Icon, title, text }, idx) => (
              <ScrollReveal key={title} variant="up" delay={idx * 70} className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0"><Icon className="w-5 h-5" /></div>
                <div><h3 className="font-bold">{title}</h3><p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{text}</p></div>
              </ScrollReveal>
            ))}
          </section>
        </ScrollReveal>

        <HomeFaqCta />
      </div>

      <BookingModal event={selectedEvent} isOpen={Boolean(selectedEvent)} onClose={() => { setSelectedEvent(null); setConfirmedBooking(null); }} onConfirm={handleConfirm} isSubmitting={bookingBusy} isSuccess={Boolean(confirmedBooking)} confirmedBooking={confirmedBooking} />
    </main>
  );
}
