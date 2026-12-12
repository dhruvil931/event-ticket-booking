import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Armchair } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchEvents, createEventRequest, updateEventRequest, deleteEventRequest, addSeatsRequest,
} from '../api/eventsApi.js';
import { formatEventDate, formatPrice, getErrorMessage } from '../utils/formatters.js';
import EventFormModal from '../components/EventFormModal.jsx';
import AddSeatsModal from '../components/AddSeatsModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

// Displays the admin event management dashboard with create, edit, add-seats, and delete actions.
export default function AdminPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [seatsEvent, setSeatsEvent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadEvents = async () => {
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
    loadEvents();
  }, []);

  const handleSaveEvent = async (payload) => {
    setBusy(true);
    try {
      if (editingEvent) {
        await updateEventRequest(editingEvent.id, payload);
        toast.success('Event updated');
      } else {
        await createEventRequest(payload);
        toast.success('Event created');
      }
      setFormOpen(false);
      setEditingEvent(null);
      await loadEvents();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save event'));
    } finally {
      setBusy(false);
    }
  };

  const handleAddSeats = async (eventId, seats) => {
    setBusy(true);
    try {
      await addSeatsRequest(eventId, seats);
      toast.success(`Added ${seats} seats`);
      setSeatsEvent(null);
      await loadEvents();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not add seats'));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteEventRequest(deleteTarget.id);
      toast.success('Event deleted');
      setDeleteTarget(null);
      await loadEvents();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete event'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Admin Panel</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage events, capacity, and pricing.</p>
        </div>
        <button type="button" onClick={() => { setEditingEvent(null); setFormOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm">
          <Plus className="w-4 h-4" /> New Event
        </button>
      </div>

      <div className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Seats</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-400">Loading events...</td></tr>
            ) : events.map((ev) => (
              <tr key={ev.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="px-4 py-3">
                  <div className="font-semibold">{ev.name}</div>
                  <div className="text-xs text-slate-500">{ev.code} · {ev.venue}</div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">{formatEventDate(ev.date_time)}</td>
                <td className="px-4 py-3 font-medium">{formatPrice(ev.price)}</td>
                <td className="px-4 py-3">{ev.seats_available} / {ev.total_seats}</td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <button type="button" title="Add seats" onClick={() => setSeatsEvent(ev)} className="p-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                    <Armchair className="w-4 h-4" />
                  </button>
                  <button type="button" title="Edit event" onClick={() => { setEditingEvent(ev); setFormOpen(true); }} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button type="button" title="Delete event" onClick={() => setDeleteTarget(ev)} className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-600 dark:text-rose-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <EventFormModal isOpen={formOpen} initialEvent={editingEvent} isSubmitting={busy} onClose={() => setFormOpen(false)} onSave={handleSaveEvent} />
      <AddSeatsModal event={seatsEvent} isSubmitting={busy} onClose={() => setSeatsEvent(null)} onConfirm={handleAddSeats} />
      <ConfirmDialog isOpen={Boolean(deleteTarget)} title="Delete Event?" message={`Delete "${deleteTarget?.name}"? Events with confirmed bookings cannot be deleted.`} confirmLabel="Delete" isBusy={busy} onCancel={() => setDeleteTarget(null)} onConfirm={handleDelete} />
    </main>
  );
}
