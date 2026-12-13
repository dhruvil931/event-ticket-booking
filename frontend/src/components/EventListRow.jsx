import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Heart, MapPin, Ticket } from 'lucide-react';
import { CATEGORY_STYLES, formatEventDate, formatPrice } from '../utils/formatters.js';
import Badge from './Badge.jsx';
import Button from './Button.jsx';

// Displays a compact horizontal event row with CSS-token hover lift and stagger timing.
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
      style={{ '--i': index }}
      className="animate-fade-up rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 sm:p-5 shadow-soft hover:shadow-medium hover:-translate-y-2 transition-[transform,box-shadow] duration-card ease-smooth flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <span className={`hidden sm:block w-2.5 h-14 rounded-full bg-gradient-to-b ${style.gradient} shrink-0`} />
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Badge variant={event.category}>{style.label}</Badge>
            <Link to={`/events/${event.id}`} className="text-lg font-bold text-[var(--text)] hover:text-[var(--primary)] truncate">
              {event.name}
            </Link>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[var(--primary)]" />{event.venue}</span>
            <span className="inline-flex items-center gap-1.5"><Calendar className="w-4 h-4 text-[var(--primary)]" />{formatEventDate(event.date_time)}</span>
            <span className="inline-flex items-center gap-1.5 font-num"><Ticket className="w-4 h-4 text-[var(--primary)]" />{event.seats_available} left</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="font-num text-lg font-extrabold text-[var(--accent)]">{event.price === 0 ? 'Free' : formatPrice(event.price)}</span>
        {onToggleFavorite && (
          <button
            type="button"
            aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
            onClick={() => onToggleFavorite(event.id)}
            className="p-2 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-2)] active:scale-90 transition-transform duration-fast ease-smooth"
          >
            <Heart key={isFavorited ? 'fav' : 'unfav'} className={`w-4 h-4 animate-pop ${isFavorited ? 'fill-rose-500 text-rose-500' : 'text-[var(--text-muted)]'}`} />
          </button>
        )}
        <Button size="sm" variant={isDisabled ? 'secondary' : 'accent'} disabled={isDisabled} onClick={() => onBook(event)}>
          <Ticket className="w-3.5 h-3.5" />
          <span>{buttonLabel}</span>
          {!isDisabled && <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform duration-fast ease-smooth" />}
        </Button>
      </div>
    </article>
  );
}

export default memo(EventListRow);
