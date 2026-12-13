import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { searchEvents } from '../api/eventsApi.js';
import { bookTicketsRequest } from '../api/bookingsApi.js';
import { getErrorMessage } from '../utils/formatters.js';
import CalendarDayPanel from '../components/CalendarDayPanel.jsx';
import BookingModal from '../components/BookingModal.jsx';
import Button from '../components/Button.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';
import Skeleton from '../components/Skeleton.jsx';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DOT_COLORS = { concert: 'bg-violet-500', conference: 'bg-sky-500', sports: 'bg-emerald-500', theatre: 'bg-rose-500' };

// Formats a local Date into a YYYY-MM-DD lookup key.
function toDayKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// Displays a hand-built CSS grid month calendar with category dots and day details panel.
export default function CalendarPage() {
  const [cursor, setCursor] = useState(() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), 1); });
  const [selectedDay, setSelectedDay] = useState(() => toDayKey(new Date()));
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const loadMonth = useCallback(async (signal) => {
    setLoading(true);
    try {
      const dateFrom = new Date(year, month, 1, 0, 0, 0, 0).toISOString();
      const dateTo = new Date(year, month + 1, 0, 23, 59, 59, 999).toISOString();
      setEvents(await searchEvents({ dateFrom, dateTo }, signal));
    } catch (err) {
      if (err?.code !== 'ERR_CANCELED' && err?.name !== 'CanceledError') toast.error(getErrorMessage(err, 'Failed to load calendar'));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    const controller = new AbortController();
    loadMonth(controller.signal);
    return () => controller.abort();
  }, [loadMonth]);

  const eventsByDay = useMemo(() => {
    const map = {};
    for (const ev of events) {
      const key = toDayKey(new Date(ev.date_time));
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    }
    return map;
  }, [events]);

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const handleConfirm = async (eventId, tickets) => {
    setBookingBusy(true);
    try {
      const booking = await bookTicketsRequest(eventId, tickets);
      toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''}!`);
      setConfirmedBooking(booking);
      await loadMonth();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Booking failed'));
    } finally {
      setBookingBusy(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Events Calendar</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Pick a date to see scheduled live events.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" aria-label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))}><ChevronLeft className="w-4 h-4" /></Button>
          <span className="min-w-[150px] text-center font-bold text-sm">{cursor.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</span>
          <Button size="sm" variant="secondary" aria-label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))}><ChevronRight className="w-4 h-4" /></Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <ScrollReveal variant="up" className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm">
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400 pb-2">
            {WEEKDAYS.map((d) => <div key={d}>{d}</div>)}
          </div>
          {loading ? <Skeleton className="h-72 rounded-xl" /> : (
            <div className="grid grid-cols-7 gap-1.5">
              {cells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="h-16 sm:h-20" />;
                const key = toDayKey(new Date(year, month, day));
                const list = eventsByDay[key] || [];
                const active = selectedDay === key;
                return (
                  <button key={key} type="button" onClick={() => setSelectedDay(key)}
                    className={`h-16 sm:h-20 rounded-xl p-2 flex flex-col justify-between items-start border transition-transform duration-150 active:scale-95 ${
                      active ? 'border-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/20' : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}>
                    <span className={`text-xs font-bold ${active ? 'text-indigo-600 dark:text-indigo-300' : ''}`}>{day}</span>
                    <div className="flex flex-wrap gap-1">
                      {list.slice(0, 4).map((ev) => <span key={ev.id} className={`w-2 h-2 rounded-full ${DOT_COLORS[ev.category] || 'bg-indigo-500'}`} />)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </ScrollReveal>

        <ScrollReveal variant="left" delay={70}>
          <CalendarDayPanel selectedDay={selectedDay} events={eventsByDay[selectedDay] || []} onBook={setSelectedEvent} />
        </ScrollReveal>
      </div>

      <BookingModal event={selectedEvent} isOpen={Boolean(selectedEvent)} onClose={() => { setSelectedEvent(null); setConfirmedBooking(null); }} onConfirm={handleConfirm} isSubmitting={bookingBusy} isSuccess={Boolean(confirmedBooking)} confirmedBooking={confirmedBooking} />
    </main>
  );
}
