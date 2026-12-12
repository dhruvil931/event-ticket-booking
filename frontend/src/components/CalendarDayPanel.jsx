import { Link } from 'react-router-dom';
import { Calendar as CalendarIcon, MapPin } from 'lucide-react';
import { formatEventDate, formatPrice } from '../utils/formatters.js';
import Badge from './Badge.jsx';
import Button from './Button.jsx';

// Displays the events scheduled for the selected calendar date in a side panel.
export default function CalendarDayPanel({ selectedDay, events, onBook }) {
  return (
    <aside className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <CalendarIcon className="w-4 h-4 text-indigo-500" />
        <h2 className="font-bold text-sm">{selectedDay}</h2>
      </div>
      {events.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">No events scheduled on this date.</p>
      ) : events.map((ev) => (
        <div key={ev.id} className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Badge variant={ev.category}>{ev.category}</Badge>
            <span className="text-xs font-bold">{formatPrice(ev.price)}</span>
          </div>
          <Link to={`/events/${ev.id}`} className="block font-bold text-sm hover:text-indigo-600">{ev.name}</Link>
          <p className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{ev.venue}</p>
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-slate-400">{formatEventDate(ev.date_time)}</span>
            <Button size="sm" disabled={ev.seats_available <= 0} onClick={() => onBook(ev)}>{ev.seats_available <= 0 ? 'Sold out' : 'Book'}</Button>
          </div>
        </div>
      ))}
    </aside>
  );
}
