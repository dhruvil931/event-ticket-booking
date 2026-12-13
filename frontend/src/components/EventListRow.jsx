import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Heart, MapPin, Ticket } from 'lucide-react';
import { CATEGORY_STYLES, formatEventDate, formatPrice } from '../utils/formatters.js';
import Badge from './Badge.jsx';
import Button from './Button.jsx';

// Displays a compact horizontal event row for the Events page list view mode.
function EventListRow({ event, onBook, onToggleFavorite, isFavorited = false, index = 0 }) {
  const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.concert;
  const hasStarted = new Date(event.date_time).getTime() <= Date.now();
  const isSoldOut = event.seats_available <= 0;
  const isDisabled = hasStarted || isSoldOut;

  let buttonLabel = 'Book Tickets';
  if (hasStarted) buttonLabel = 'Event started';
  else if (isSoldOut) buttonLabel = 'Sold out';

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 30, 240)}ms` }}
      className="animate-fade-up rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-transform duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <Link to={`/events/${event.id}`} className="hidden sm:block w-28 h-20 rounded-xl overflow-hidden shrink-0 bg-slate-900 relative group/thumb">
          <img
            src={style.image}
            alt={style.label}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent" />
        </Link>
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Badge variant={event.category}>{style.label}</Badge>
            <Link to={`/events/${event.id}`} className="text-lg font-bold hover:text-indigo-600 dark:hover:text-indigo-400 truncate">
              {event.name}
            </Link>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />{event.venue}</span>
            <span className="inline-flex items-center gap-1.5"><Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />{formatEventDate(event.date_time)}</span>
            <span className="inline-flex items-center gap-1.5"><Ticket className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />{event.seats_available} left</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="text-lg font-extrabold">{event.price === 0 ? 'Free' : formatPrice(event.price)}</span>
        {onToggleFavorite && (
          <button
            type="button"
            aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
            onClick={() => onToggleFavorite(event.id)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-90 transition-transform duration-150"
          >
            <Heart key={isFavorited ? 'fav' : 'unfav'} className={`w-4 h-4 animate-pop ${isFavorited ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
          </button>
        )}
        <Button size="sm" variant={isDisabled ? 'secondary' : 'primary'} disabled={isDisabled} onClick={() => onBook(event)}>
          <Ticket className="w-3.5 h-3.5" />
          <span>{buttonLabel}</span>
          {!isDisabled && <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform duration-150" />}
        </Button>
      </div>
    </article>
  );
}

export default memo(EventListRow);
