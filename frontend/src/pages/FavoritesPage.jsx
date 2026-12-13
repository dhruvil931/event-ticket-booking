import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { bookTicketsRequest } from '../api/bookingsApi.js';
import { getErrorMessage } from '../utils/formatters.js';
import { useFavorites } from '../hooks/useFavorites.js';
import EventCard from '../components/EventCard.jsx';
import EventSkeletonGrid from '../components/EventSkeletonGrid.jsx';
import BookingModal from '../components/BookingModal.jsx';
import Button from '../components/Button.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';

// Displays the signed-in user's favorited events with instant un-heart and booking actions.
export default function FavoritesPage() {
  const { favoriteEvents, loadingFavorites, loadFavorites, toggleFavorite } = useFavorites();
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const handleConfirmBooking = async (eventId, tickets) => {
    setBookingBusy(true);
    try {
      const booking = await bookTicketsRequest(eventId, tickets);
      toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''}!`);
      setConfirmedBooking(booking);
      await loadFavorites();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Booking failed'));
    } finally {
      setBookingBusy(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Favorites</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Events you have hearted to keep an eye on.</p>
      </div>

      {loadingFavorites ? <EventSkeletonGrid /> : favoriteEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-4">
          <Heart className="w-12 h-12 mx-auto text-rose-500 animate-float" />
          <h3 className="text-lg font-bold">No favorites yet</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Tap the heart icon on any event card to save it here.</p>
          <Link to="/events"><Button>Browse Events</Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoriteEvents.map((ev, idx) => (
            <ScrollReveal key={ev.id} variant="up" delay={(idx % 3) * 60}>
              <EventCard event={ev} index={idx} isFavorited={true} onToggleFavorite={toggleFavorite} onBook={setSelectedEvent} />
            </ScrollReveal>
          ))}
        </div>
      )}

      <BookingModal event={selectedEvent} isOpen={Boolean(selectedEvent)} onClose={() => { setSelectedEvent(null); setConfirmedBooking(null); }} onConfirm={handleConfirmBooking} isSubmitting={bookingBusy} isSuccess={Boolean(confirmedBooking)} confirmedBooking={confirmedBooking} />
    </main>
  );
}
