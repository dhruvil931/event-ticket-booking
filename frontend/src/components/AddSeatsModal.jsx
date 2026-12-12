import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

// Displays a modal form for admins to add extra seats to an existing event.
export default function AddSeatsModal({ event, isSubmitting, onClose, onConfirm }) {
  const [seats, setSeats] = useState('25');

  useEffect(() => {
    setSeats('25');
  }, [event?.id]);

  if (!event) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(event.id, Number(seats));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Add Seats</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Adding capacity to <span className="font-semibold">{event.name}</span> (currently {event.seats_available} available).
        </p>
        <input
          type="number"
          min="1"
          step="1"
          required
          value={seats}
          onChange={(e) => setSeats(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
        />
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700">
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white disabled:opacity-60"
          >
            {isSubmitting ? 'Adding...' : 'Add Seats'}
          </button>
        </div>
      </form>
    </div>
  );
}
