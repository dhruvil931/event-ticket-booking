import { Link } from 'react-router-dom';
import { Calendar as CalendarIcon, MapPin } from 'lucide-react';
import { CATEGORY_STYLES, formatEventDate, formatPrice } from '../utils/formatters.js';
import Badge from './Badge.jsx';
import Button from './Button.jsx';

// Displays the events scheduled for the selected calendar date in a themed side panel.
export default function CalendarDayPanel({ selectedDay, events, onBook }) {
  return (
    <aside className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-soft space-y-4">
      <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
        <CalendarIcon className="w-4 h-4 text-[var(--primary)]" />
        <h2 className="font-bold text-sm font-num">{selectedDay}</h2>
      </div>
      {events.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)] py-6 text-center">No events scheduled on this date.</p>
      ) : events.map((ev) => {
        const style = CATEGORY_STYLES[ev.category] || CATEGORY_STYLES.concert;
        return (
          <div key={ev.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/50 p-3.5 space-y-2.5">
            <div className={`h-1.5 w-full rounded-full bg-gradient-to-r ${style.gradient}`} />
            <div className="flex items-center justify-between gap-2">
              <Badge variant={ev.category}>{style.label}</Badge>
              <span className="font-num text-xs font-bold text-[var(--accent)]">{ev.price === 0 ? 'Free' : formatPrice(ev.price)}</span>
            </div>
            <Link to={`/events/${ev.id}`} className="block font-bold text-sm text-[var(--text)] hover:text-[var(--primary)] truncate">{ev.name}</Link>
            <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 truncate"><MapPin className="w-3.5 h-3.5 shrink-0" />{ev.venue}</p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-[var(--text-muted)]">{formatEventDate(ev.date_time)}</span>
              <Button size="sm" variant={ev.seats_available <= 0 ? 'secondary' : 'accent'} disabled={ev.seats_available <= 0} onClick={() => onBook(ev)}>
                {ev.seats_available <= 0 ? 'Sold out' : 'Book'}
              </Button>
            </div>
          </div>
        );
      })}
    </aside>
  );
}
