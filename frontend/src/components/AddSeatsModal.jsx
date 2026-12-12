import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';

// Displays a modal form for admins to add extra seats to an existing event.
export default function AddSeatsModal({ event, isSubmitting, onClose, onConfirm }) {
  const [seats, setSeats] = useState('25');

  useEffect(() => {
    setSeats('25');
  }, [event?.id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(event.id, Number(seats));
  };

  return (
    <Modal isOpen={Boolean(event)} onClose={isSubmitting ? undefined : onClose} maxWidth="max-w-sm" title="Add Seats">
      {event && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Adding capacity to <span className="font-semibold">{event.name}</span> ({event.seats_available} available).
          </p>
          <input
            type="number"
            min="1"
            step="1"
            required
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" disabled={isSubmitting} onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add Seats'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
