import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarX2, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchEvents, searchEvents } from '../api/eventsApi.js';
import { bookTicketsRequest } from '../api/bookingsApi.js';
import { getErrorMessage } from '../utils/formatters.js';
import { useDebounce } from '../hooks/useDebounce.js';
import HeroBanner from '../components/HeroBanner.jsx';
import EventCard from '../components/EventCard.jsx';
import EventSkeletonGrid from '../components/EventSkeletonGrid.jsx';
import FilterBar from '../components/FilterBar.jsx';
import BookingModal from '../components/BookingModal.jsx';
import Button from '../components/Button.jsx';

const EMPTY_FILTERS = { name: '', venue: '', category: '', dateFrom: '', dateTo: '', minPrice: '', maxPrice: '' };
const PAGE_SIZE = 9;

// Displays the hero search banner, debounced filter bar, paginated event grid, and booking modal.
export default function DashboardPage() {
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    name: searchParams.get('name') || '',
    category: searchParams.get('category') || '',
  }));
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const debouncedFilters = useDebounce(filters, 400);

  const loadEvents = useCallback(async (activeFilters, signal) => {
    setLoading(true);
    try {
      const hasFilters = Object.values(activeFilters).some((v) => v !== '');
      const list = hasFilters ? await searchEvents(activeFilters, signal) : await fetchEvents(signal);
      setEvents(list);
      setPage(1);
    } catch (err) {
      if (err?.code !== 'ERR_CANCELED' && err?.name !== 'CanceledError') {
        toast.error(getErrorMessage(err, 'Failed to load events'));
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadEvents(debouncedFilters, controller.signal);
    return () => controller.abort();
  }, [debouncedFilters, loadEvents]);

  const handleConfirmBooking = useCallback(async (eventId, tickets) => {
    setBookingBusy(true);
    try {
      await bookTicketsRequest(eventId, tickets);
      setBookingSuccess(true);
      setTimeout(async () => {
        toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''}!`);
        setBookingSuccess(false);
        setSelectedEvent(null);
        await loadEvents(debouncedFilters);
      }, 650);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Booking failed'));
    } finally {
      setBookingBusy(false);
    }
  }, [debouncedFilters, loadEvents]);

  const totalPages = Math.max(1, Math.ceil(events.length / PAGE_SIZE));
  const pagedEvents = events.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      <HeroBanner searchName={filters.name} onSearchChange={(name) => setFilters({ ...filters, name })} />
      <FilterBar filters={filters} onChange={setFilters} onClear={() => setFilters(EMPTY_FILTERS)} />

      {loading ? (
        <EventSkeletonGrid />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-4">
          <CalendarX2 className="w-12 h-12 mx-auto text-indigo-500 animate-float" />
          <h3 className="text-lg font-bold">No matching events found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Try clearing a filter or searching another keyword.</p>
          <Button onClick={() => setFilters(EMPTY_FILTERS)}>Show all upcoming events</Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pagedEvents.map((event, idx) => (
              <EventCard key={event.id} event={event} index={idx} onBook={setSelectedEvent} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button size="sm" variant="secondary" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft className="w-4 h-4" /> Prev
              </Button>
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Page {page} of {totalPages}
              </span>
              <Button size="sm" variant="secondary" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </>
      )}

      <BookingModal
        event={selectedEvent}
        isOpen={Boolean(selectedEvent)}
        onClose={() => { setSelectedEvent(null); setBookingSuccess(false); }}
        onConfirm={handleConfirmBooking}
        isSubmitting={bookingBusy}
        isSuccess={bookingSuccess}
      />
    </main>
  );
}
