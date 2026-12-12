import { useEffect, useState } from 'react';
import { CalendarX2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchEvents, searchEvents } from '../api/eventsApi.js';
import { bookTicketsRequest } from '../api/bookingsApi.js';
import { getErrorMessage } from '../utils/formatters.js';
import EventCard from '../components/EventCard.jsx';
import EventSkeletonGrid from '../components/EventSkeletonGrid.jsx';
import FilterBar from '../components/FilterBar.jsx';
import BookingModal from '../components/BookingModal.jsx';

const EMPTY_FILTERS = { name: '', venue: '', category: '', dateFrom: '', dateTo: '', minPrice: '', maxPrice: '' };

// Displays the main events dashboard with hero banner, search filters, event grid, and booking modal.
export default function DashboardPage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingBusy, setBookingBusy] = useState(false);

  const loadAllEvents = async () => {
    setLoading(true);
    try {
      setEvents(await fetchEvents());
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllEvents();
  }, []);

  const handleSearch = async (nextFilters = filters) => {
    setLoading(true);
    try {
      const hasAny = Object.values(nextFilters).some((v) => v !== '');
      setEvents(hasAny ? await searchEvents(nextFilters) : await fetchEvents());
    } catch (err) {
      toast.error(getErrorMessage(err, 'Search failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFilters(EMPTY_FILTERS);
    loadAllEvents();
  };

  const handleConfirmBooking = async (eventId, tickets) => {
    setBookingBusy(true);
    try {
      await bookTicketsRequest(eventId, tickets);
      toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''}!`);
      setSelectedEvent(null);
      await handleSearch(filters);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Booking failed'));
    } finally {
      setBookingBusy(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <section className="rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white p-8 shadow-lg">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15">
          <Sparkles className="w-3.5 h-3.5" /> Upcoming Experiences
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold">Find your next live event</h1>
        <p className="mt-2 text-indigo-100 max-w-2xl">
          Browse upcoming concerts, conferences, sports, and theatre shows with instant seat reservations.
        </p>
      </section>

      <FilterBar filters={filters} onChange={setFilters} onClear={handleClear} onSubmit={() => handleSearch(filters)} />

      {loading ? (
        <EventSkeletonGrid />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-3">
          <CalendarX2 className="w-10 h-10 mx-auto text-slate-400" />
          <h3 className="text-lg font-bold">No matching events found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Try loosening your search filters or dates.</p>
          <button type="button" onClick={handleClear} className="px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white">
            Show all upcoming events
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={setSelectedEvent} />
          ))}
        </div>
      )}

      <BookingModal
        event={selectedEvent}
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        onConfirm={handleConfirmBooking}
        isSubmitting={bookingBusy}
      />
    </main>
  );
}
