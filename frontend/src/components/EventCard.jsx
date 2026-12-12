import { Calendar, MapPin, Ticket } from 'lucide-react';
import { CATEGORY_STYLES, formatEventDate, formatPrice } from '../utils/formatters.js';

// Displays a single event card with category styling, seat availability, and booking action.
export default function EventCard({ event, onBook }) {
  const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.concert;
  const hasStarted = new Date(event.date_time).getTime() <= Date.now();
  const isSoldOut = event.seats_available <= 0;
  const isDisabled = hasStarted || isSoldOut;
  const isLowSeats = event.seats_available > 0 && event.seats_available <= 10;

  let buttonLabel = 'Book';
  if (hasStarted) buttonLabel = 'Started';
  else if (isSoldOut) buttonLabel = 'Sold out';

  return (
    <article className="group rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-200 flex flex-col">
      <div className={`bg-gradient-to-r ${style.gradient} p-5 text-white flex items-start justify-between gap-3`}>
        <div>
          <span className="inline-block text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm">
            {style.label}
          </span>
          <h3 className="mt-3 text-lg font-bold leading-snug">{event.name}</h3>
        </div>
        <span className="shrink-0 text-sm font-bold px-3 py-1 rounded-xl bg-slate-950/30 backdrop-blur-sm">
          {event.price === 0 ? 'Free' : formatPrice(event.price)}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>{formatEventDate(event.date_time)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-indigo-500 shrink-0" />
            <span className={isLowSeats ? 'font-semibold text-amber-600 dark:text-amber-400' : ''}>
              {isSoldOut ? '0 seats left' : `${event.seats_available} seats left`}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="text-xs font-mono text-slate-400">{event.code}</span>
          <button
            type="button"
            disabled={isDisabled}
            title={isDisabled ? `Unavailable: ${buttonLabel}` : 'Book tickets'}
            onClick={() => onBook(event)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              isDisabled
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:opacity-95 shadow-sm'
            }`}
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </article>
  );
}
