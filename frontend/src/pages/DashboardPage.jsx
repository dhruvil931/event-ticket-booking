import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarX2, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchEvents, getCachedEvents, searchEvents } from '../api/eventsApi.js';
import { bookTicketsRequest } from '../api/bookingsApi.js';
import { getErrorMessage } from '../utils/formatters.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useFavorites } from '../hooks/useFavorites.js';
import EventCard from '../components/EventCard.jsx';
import EventListRow from '../components/EventListRow.jsx';
import EventSkeletonGrid from '../components/EventSkeletonGrid.jsx';
import FilterBar from '../components/FilterBar.jsx';
import BookingModal from '../components/BookingModal.jsx';
import Button from '../components/Button.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';

const EMPTY_FILTERS = { name: '', venue: '', category: '', dateFrom: '', dateTo: '', minPrice: '', maxPrice: '' };
const PAGE_SIZE = 9;

// Displays searchable, sortable upcoming events in grid or list view with 300 ms debounce.
export default function DashboardPage() {
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState(() => getCachedEvents()?.events || []);
  const [filters, setFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    name: searchParams.get('name') || '',
    venue: searchParams.get('venue') || '',
    category: searchParams.get('category') || '',
  }));
  const [sort, setSort] = useState('soonest');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(() => !getCachedEvents());
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const debouncedFilters = useDebounce(filters, 300);
  const { favoriteIds, toggleFavorite } = useFavorites();

  const loadEvents = useCallback(async (activeFilters, signal) => {
    const hasFilters = Object.values(activeFilters).some((v) => v !== '');
    if (hasFilters || !getCachedEvents()) setLoading(true);
    try {
      const hasFilters = Object.values(activeFilters).some((v) => v !== '');
      const list = hasFilters ? await searchEvents(activeFilters, signal) : await fetchEvents(signal);
      setEvents(list);
      setPage(1);
    } catch (err) {
      if (err?.code !== 'ERR_CANCELED' && err?.name !== 'CanceledError') toast.error(getErrorMessage(err, 'Failed to load events'));
    } finally { if (!signal?.aborted) setLoading(false); }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadEvents(debouncedFilters, controller.signal);
    return () => controller.abort();
  }, [debouncedFilters, loadEvents]);

  const handleConfirmBooking = useCallback(async (eventId, tickets) => {
    setBookingBusy(true);
    try {
      const booking = await bookTicketsRequest(eventId, tickets);
      toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''}!`);
      setConfirmedBooking(booking);
      await loadEvents(debouncedFilters);
    } catch (err) { toast.error(getErrorMessage(err, 'Booking failed')); }
    finally { setBookingBusy(false); }
  }, [debouncedFilters, loadEvents]);

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    if (sort === 'price-asc') copy.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') copy.sort((a, b) => b.price - a.price);
    return copy;
  }, [events, sort]);

  const totalPages = Math.max(1, Math.ceil(sortedEvents.length / PAGE_SIZE));
  const pagedEvents = sortedEvents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-[#0A0F1F] p-6 sm:p-8 text-white shadow-medium border border-[var(--border)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-hero-grid opacity-65" />
        <div aria-hidden="true" style={{ background: 'radial-gradient(circle at 85% 25%, rgba(124,58,237,0.4), transparent 55%)' }} className="pointer-events-none absolute inset-0" />
        <div className="relative z-10">
          <h1 className="text-3xl font-extrabold">Explore Events</h1>
          <p className="mt-1 text-sm text-slate-300">Filter, sort, and save your favorite live shows.</p>
        </div>
      </section>

      <FilterBar filters={filters} resultCount={sortedEvents.length} onChange={setFilters} onClear={() => setFilters(EMPTY_FILTERS)} sort={sort} onSortChange={setSort} viewMode={viewMode} onViewChange={setViewMode} />

      {loading ? <EventSkeletonGrid /> : sortedEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center space-y-4">
          <CalendarX2 className="w-12 h-12 mx-auto text-[var(--primary)]" />
          <h3 className="text-lg font-bold">No matching events found</h3>
          <p className="text-sm text-[var(--text-muted)]">Try clearing a filter or changing your search.</p>
          <Button onClick={() => setFilters(EMPTY_FILTERS)}>Show all upcoming events</Button>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pagedEvents.map((ev, idx) => (
                <ScrollReveal key={ev.id} delay={(idx % 3) * 40}>
                  <EventCard event={ev} index={idx} isFavorited={favoriteIds.has(ev.id)} onToggleFavorite={toggleFavorite} onBook={setSelectedEvent} />
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {pagedEvents.map((ev, idx) => (
                <ScrollReveal key={ev.id} delay={Math.min(idx * 40, 160)}>
                  <EventListRow event={ev} index={idx} isFavorited={favoriteIds.has(ev.id)} onToggleFavorite={toggleFavorite} onBook={setSelectedEvent} />
                </ScrollReveal>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button size="sm" variant="secondary" disabled={page === 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="w-4 h-4" /> Prev</Button>
              <span className="font-num text-sm font-medium text-[var(--text-muted)]">Page {page} of {totalPages}</span>
              <Button size="sm" variant="secondary" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next <ChevronRight className="w-4 h-4" /></Button>
            </div>
          )}
        </>
      )}

      <BookingModal event={selectedEvent} isOpen={Boolean(selectedEvent)} onClose={() => { setSelectedEvent(null); setConfirmedBooking(null); }} onConfirm={handleConfirmBooking} isSubmitting={bookingBusy} isSuccess={Boolean(confirmedBooking)} confirmedBooking={confirmedBooking} />
    </main>
  );
}
