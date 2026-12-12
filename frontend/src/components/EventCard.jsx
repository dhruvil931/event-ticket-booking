import { memo } from 'react';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { CATEGORY_STYLES, formatEventDate, formatPrice } from '../utils/formatters.js';
import Badge from './Badge.jsx';
import Button from './Button.jsx';

// Displays a memoized event card with staggered entrance, seat progress bar, and booking action.
function EventCard({ event, onBook, index = 0 }) {
  const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.concert;
  const hasStarted = new Date(event.date_time).getTime() <= Date.now();
  const isSoldOut = event.seats_available <= 0;
  const isDisabled = hasStarted || isSoldOut;
  const isLowSeats = event.seats_available > 0 && event.seats_available <= 10;
  const totalSeats = Math.max(1, event.total_seats || event.seats_available || 1);
  const ratio = Math.max(0, Math.min(1, event.seats_available / totalSeats));

  let buttonLabel = 'Book';
  if (hasStarted) buttonLabel = 'Event started';
  else if (isSoldOut) buttonLabel = 'Sold out';

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 60, 400)}ms` }}
      className="group animate-fade-up rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-transform duration-200 ease-out flex flex-col"
    >
      <div className={`relative overflow-hidden card-shine bg-gradient-to-r ${style.gradient} p-5 text-white flex items-start justify-between gap-3`}>
        <div>
          <Badge variant="glass">{style.label}</Badge>
          <h3 className="mt-3 text-lg font-bold leading-snug">{event.name}</h3>
        </div>
        <span className="shrink-0 text-sm font-bold px-3 py-1 rounded-xl bg-slate-950/30">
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
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="w-4 h-4 text-indigo-500 shrink-0" />
                {isSoldOut ? '0 seats left' : `${event.seats_available} seats left`}
              </span>
              {isLowSeats && <Badge variant="warning" pulse>Few left</Badge>}
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                style={{ transform: `scaleX(${ratio})` }}
                className={`h-full w-full origin-left transition-transform duration-300 ease-out rounded-full ${
                  isLowSeats ? 'bg-amber-500' : 'bg-gradient-to-r from-indigo-500 to-violet-500'
                }`}
              />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="text-xs font-mono text-slate-400">{event.code}</span>
          <Button
            size="sm"
            variant={isDisabled ? 'secondary' : 'primary'}
            disabled={isDisabled}
            title={isDisabled ? buttonLabel : 'Book tickets'}
            onClick={() => onBook(event)}
          >
            {buttonLabel}
          </Button>
        </div>
      </div>
    </article>
  );
}

export default memo(EventCard);
