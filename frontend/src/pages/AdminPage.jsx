import { useCallback, useEffect, useState } from 'react';
import { Armchair, ListChecks, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchEvents, createEventRequest, updateEventRequest, deleteEventRequest, addSeatsRequest } from '../api/eventsApi.js';
import { fetchAdminStats } from '../api/adminApi.js';
import { CATEGORY_STYLES, formatEventDate, formatPrice, getErrorMessage } from '../utils/formatters.js';
import AdminStats from '../components/AdminStats.jsx';
import AdminCharts from '../components/AdminCharts.jsx';
import EventBookingsModal from '../components/EventBookingsModal.jsx';
import EventFormModal from '../components/EventFormModal.jsx';
import AddSeatsModal from '../components/AddSeatsModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Button from '../components/Button.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';
import Skeleton from '../components/Skeleton.jsx';

// Displays the admin analytics cards, charts, events table, and per-event bookings modal.
export default function AdminPage() {
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({ summary: {}, bookingsByCategory: [], revenueByEvent: [], bookings: [] });
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [seatsEvent, setSeatsEvent] = useState(null);
  const [bookingsEvent, setBookingsEvent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadDashboard = useCallback(async (signal) => {
    setLoading(true);
    try {
      const [evList, dashStats] = await Promise.all([fetchEvents(signal), fetchAdminStats(signal)]);
      setEvents(evList);
      setStats(dashStats);
    } catch (err) {
      if (err?.code !== 'ERR_CANCELED' && err?.name !== 'CanceledError') toast.error(getErrorMessage(err, 'Failed to load admin data'));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);

  const handleSaveEvent = async (payload) => {
    setBusy(true);
    try {
      if (editingEvent) { await updateEventRequest(editingEvent.id, payload); toast.success('Event updated'); }
      else { await createEventRequest(payload); toast.success('Event created'); }
      setFormOpen(false);
      setEditingEvent(null);
      await loadDashboard();
    } catch (err) { toast.error(getErrorMessage(err, 'Could not save event')); }
    finally { setBusy(false); }
  };

  const handleAddSeats = async (eventId, seats) => {
    setBusy(true);
    try {
      await addSeatsRequest(eventId, seats);
      toast.success(`Added ${seats} seats`);
      setSeatsEvent(null);
      await loadDashboard();
    } catch (err) { toast.error(getErrorMessage(err, 'Could not add seats')); }
    finally { setBusy(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteEventRequest(deleteTarget.id);
      toast.success('Event deleted');
      setDeleteTarget(null);
      await loadDashboard();
    } catch (err) { toast.error(getErrorMessage(err, 'Could not delete event')); }
    finally { setBusy(false); }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold">Admin Dashboard</h1><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Track revenue, manage events, and inspect bookings.</p></div>
        <Button onClick={() => { setEditingEvent(null); setFormOpen(true); }}><Plus className="w-4 h-4" /> New Event</Button>
      </div>

      <ScrollReveal variant="up"><AdminStats summary={stats.summary} /></ScrollReveal>
      <ScrollReveal variant="up" delay={60}><AdminCharts bookingsByCategory={stats.bookingsByCategory} revenueByEvent={stats.revenueByEvent} /></ScrollReveal>

      <ScrollReveal variant="up" delay={100} className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400">
            <tr><th className="px-4 py-3">Event</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Seats</th><th className="px-4 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? <tr><td colSpan="5" className="p-4"><Skeleton className="h-24 rounded-xl" /></td></tr> : events.map((ev) => (
              <tr key={ev.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={(CATEGORY_STYLES[ev.category] || CATEGORY_STYLES.concert).image}
                      alt={ev.category}
                      loading="lazy"
                      className="w-10 h-10 rounded-lg object-cover shrink-0 bg-slate-200 dark:bg-slate-800"
                    />
                    <div>
                      <div className="font-semibold">{ev.name}</div>
                      <div className="text-xs text-slate-500">{ev.code} · {ev.venue}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">{formatEventDate(ev.date_time)}</td>
                <td className="px-4 py-3 font-medium">{formatPrice(ev.price)}</td>
                <td className="px-4 py-3">{ev.seats_available} / {ev.total_seats}</td>
                <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                  <button type="button" title="View bookings" onClick={() => setBookingsEvent(ev)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"><ListChecks className="w-4 h-4" /></button>
                  <button type="button" title="Add seats" onClick={() => setSeatsEvent(ev)} className="p-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950 text-indigo-600 dark:text-indigo-400"><Armchair className="w-4 h-4" /></button>
                  <button type="button" title="Edit event" onClick={() => { setEditingEvent(ev); setFormOpen(true); }} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="w-4 h-4" /></button>
                  <button type="button" title="Delete event" onClick={() => setDeleteTarget(ev)} className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-600 dark:text-rose-400"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollReveal>

      <EventBookingsModal event={bookingsEvent} bookings={stats.bookings} onClose={() => setBookingsEvent(null)} />
      <EventFormModal isOpen={formOpen} initialEvent={editingEvent} isSubmitting={busy} onClose={() => setFormOpen(false)} onSave={handleSaveEvent} />
      <AddSeatsModal event={seatsEvent} isSubmitting={busy} onClose={() => setSeatsEvent(null)} onConfirm={handleAddSeats} />
      <ConfirmDialog isOpen={Boolean(deleteTarget)} title="Delete Event?" message={`Delete "${deleteTarget?.name}"? Events with confirmed bookings cannot be deleted.`} confirmLabel="Delete" isBusy={busy} onCancel={() => setDeleteTarget(null)} onConfirm={handleDelete} />
    </main>
  );
}
