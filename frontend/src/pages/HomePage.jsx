import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mic2, Music, Theater, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchEvents, getCachedEvents } from '../api/eventsApi.js';
import { bookTicketsRequest } from '../api/bookingsApi.js';
import { CATEGORY_STYLES, getErrorMessage } from '../utils/formatters.js';
import { useCountUp } from '../hooks/useCountUp.js';
import { useReveal } from '../hooks/useReveal.js';
import { useFavorites } from '../hooks/useFavorites.js';
import Hero3D from '../components/Hero3D.jsx';
import EventCard from '../components/EventCard.jsx';
import EventSkeletonGrid from '../components/EventSkeletonGrid.jsx';
import BookingModal from '../components/BookingModal.jsx';
import HowItWorksStory from '../components/HowItWorksStory.jsx';
import HomeSections from '../components/HomeSections.jsx';
import HomeFaqCta from '../components/HomeFaqCta.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';

const CATEGORY_TILES = [
  { key: 'concert', icon: Music, desc: 'Live tours, arenas & rooftop sets' },
  { key: 'conference', icon: Mic2, desc: 'Tech talks, workshops & summits' },
  { key: 'sports', icon: Trophy, desc: 'Derbies, finals & championship cups' },
  { key: 'theatre', icon: Theater, desc: 'Stage plays, musicals & improv' },
];

// Displays the Home landing page with 3D hero, horizontal featured snap row, categories, and story.
export default function HomePage() {
  const [events, setEvents] = useState(() => getCachedEvents()?.events || []);
  const [loading, setLoading] = useState(() => !getCachedEvents());
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { ref: statsRef, isRevealed: statsVisible } = useReveal(0.2);

  const loadFeatured = useCallback(async (force = false) => {
    if (!getCachedEvents()) setLoading(true);
    try { setEvents(await fetchEvents(undefined, { force })); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load featured events')); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadFeatured(false); }, [loadFeatured]);

  const featured = useMemo(() => [...events].filter((e) => e.seats_available > 0).sort((a, b) => a.seats_available - b.seats_available).slice(0, 6), [events]);
  const ticketsBooked = useMemo(() => events.reduce((s, e) => s + Math.max(0, e.total_seats - e.seats_available), 0), [events]);
  const countEvents = useCountUp(events.length, 400, statsVisible);
  const countBooked = useCountUp(ticketsBooked, 400, statsVisible);
  const countUsers = useCountUp(Math.max(12, Math.round(ticketsBooked * 0.6)), 400, statsVisible);

  const handleConfirm = useCallback(async (eventId, tickets) => {
    setBookingBusy(true);
    try {
      const booking = await bookTicketsRequest(eventId, tickets);
      toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''}!`);
      setConfirmedBooking(booking);
      await loadFeatured(true);
    } catch (err) { toast.error(getErrorMessage(err, 'Booking failed')); }
    finally { setBookingBusy(false); }
  }, [loadFeatured]);

  return (
    <main>
      <Hero3D />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        <ScrollReveal className="space-y-4">
          <div className="flex items-center justify-between">
            <div><h2 className="section-title font-extrabold">Featured &amp; Filling Fast</h2><p className="text-sm text-[var(--text-muted)]">Swipe or scroll horizontally—events sorted by scarcity.</p></div>
            <Link to="/events" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--primary)] hover:underline">View all <ArrowRight className="w-4 h-4" /></Link>
          </div>
          {loading ? <EventSkeletonGrid /> : (
            <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-3">
              {featured.map((ev, idx) => (
                <div key={ev.id} className="snap-center snap-card-scale shrink-0 w-[85vw] sm:w-[340px] lg:w-[370px]">
                  <EventCard event={ev} index={idx} isFavorited={favoriteIds.has(ev.id)} onToggleFavorite={toggleFavorite} onBook={setSelectedEvent} />
                </div>
              ))}
            </div>
          )}
        </ScrollReveal>

        <ScrollReveal className="space-y-4">
          <h2 className="section-title font-extrabold">Browse by Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORY_TILES.map(({ key, icon: Icon, desc }, idx) => {
              const style = CATEGORY_STYLES[key];
              return (
                <ScrollReveal key={key} delay={idx * 20}>
                  <Link to={`/events?category=${key}`} className={`category-tile group relative overflow-hidden rounded-2xl bg-gradient-to-br ${style.gradient} p-6 min-h-[156px] text-white shadow-medium flex flex-col justify-between`}>
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-hero-grid opacity-45" />
                    <Icon className="category-tile-icon relative z-10 w-7 h-7 text-amber-300" />
                    <div className="relative z-10">
                      <h3 className="text-lg font-extrabold">{style.label}</h3>
                      <p className="text-xs text-white/85 mt-0.5">{desc}</p>
                    </div>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </ScrollReveal>

        <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />
        <HowItWorksStory />
        <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />

        <section ref={statsRef} className="reveal-obs rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-8 shadow-soft grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div><p className="font-num text-3xl sm:text-4xl font-extrabold text-[var(--primary)]">{countEvents}</p><p className="text-xs uppercase tracking-wider text-[var(--text-muted)] mt-1">Upcoming Shows</p></div>
          <div><p className="font-num text-3xl sm:text-4xl font-extrabold text-[var(--accent)]">{countBooked}</p><p className="text-xs uppercase tracking-wider text-[var(--text-muted)] mt-1">Tickets Reserved</p></div>
          <div><p className="font-num text-3xl sm:text-4xl font-extrabold text-[var(--text)]">{countUsers}</p><p className="text-xs uppercase tracking-wider text-[var(--text-muted)] mt-1">Live Attendees</p></div>
        </section>

        <HomeSections events={events} />
        <HomeFaqCta />
      </div>

      <BookingModal event={selectedEvent} isOpen={Boolean(selectedEvent)} onClose={() => { setSelectedEvent(null); setConfirmedBooking(null); }} onConfirm={handleConfirm} isSubmitting={bookingBusy} isSuccess={Boolean(confirmedBooking)} confirmedBooking={confirmedBooking} />
    </main>
  );
}
