import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

// Formats a UTC ISO timestamp for HTML datetime-local inputs.
function toLocalInputValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

// Displays a modal form for admins to create or edit an event.
export default function EventFormModal({ isOpen, initialEvent, isSubmitting, onClose, onSave }) {
  const [form, setForm] = useState({
    code: '', name: '', venue: '', category: 'concert', dateTime: '', price: '', seats: '',
  });

  useEffect(() => {
    if (initialEvent) {
      setForm({
        code: initialEvent.code,
        name: initialEvent.name,
        venue: initialEvent.venue,
        category: initialEvent.category,
        dateTime: toLocalInputValue(initialEvent.date_time),
        price: String(initialEvent.price),
        seats: String(initialEvent.total_seats),
      });
    } else {
      setForm({ code: '', name: '', venue: '', category: 'concert', dateTime: '', price: '', seats: '' });
    }
  }, [initialEvent, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      code: form.code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      price: Number(form.price),
      seats: Number(form.seats),
    });
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{initialEvent ? 'Edit Event' : 'Create Event'}</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required placeholder="Code (e.g. CON-101)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className={inputClass} />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
        </div>

        <input required placeholder="Event Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
        <input required placeholder="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className={inputClass} />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required type="datetime-local" value={form.dateTime} onChange={(e) => setForm({ ...form, dateTime: e.target.value })} className={`${inputClass} sm:col-span-1`} />
          <input required type="number" min="0" step="0.01" placeholder="Price ($)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputClass} />
          <input required type="number" min="0" step="1" placeholder="Total Seats" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} className={inputClass} />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700">
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : initialEvent ? 'Save Changes' : 'Create Event'}
          </button>
        </div>
      </form>
    </div>
  );
}
