import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Heart, MapPin, Mic2, Music, Theater, Ticket, Trophy } from 'lucide-react';
import { CATEGORY_STYLES, formatEventDate, formatPrice, getEventTimingHint } from '../utils/formatters.js';
import Badge from './Badge.jsx';
import Button from './Button.jsx';

const CATEGORY_ICONS = { concert: Music, conference: Mic2, sports: Trophy, theatre: Theater };

// Displays a polished event card with category banner, clean lift hover, seats bar, and tactile Book button.
function EventCard({ event, onBook, onToggleFavorite, isFavorited = false, index = 0 }) {
  const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.concert;
  const CategoryIcon = CATEGORY_ICONS[event.category] || Music;
  const hasStarted = new Date(event.date_time).getTime() <= Date.now();
  const isSoldOut = event.seats_available <= 0;
  const isDisabled = hasStarted || isSoldOut;
  const isLowSeats = event.seats_available > 0 && event.seats_available <= 10;
  const timingHint = !hasStarted ? getEventTimingHint(event.date_time) : null;
  const totalSeats = Math.max(1, event.total_seats || event.seats_available || 1);
  const ratio = Math.max(0, Math.min(1, event.seats_available / totalSeats));

  let buttonLabel = 'Book Tickets';
  if (hasStarted) buttonLabel = 'Event started';
  else if (isSoldOut) buttonLabel = 'Sold out';

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 30, 240)}ms` }}
      className="animate-fade-up rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-transform duration-150 ease-out flex flex-col"
    >
      <Link to={`/events/${event.id}`} className={`group/img relative overflow-hidden bg-gradient-to-br ${style.gradient} p-5 min-h-[144px] text-white flex flex-col justify-between gap-3`}>
        <img
          src={style.image}
          alt={style.label}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover/img:scale-105"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-slate-950/35" />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <Badge variant="glass"><CategoryIcon className="w-3 h-3" />{style.label}</Badge>
          <div className="flex items-center gap-2">
            {onToggleFavorite && (
              <button
                type="button"
                aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleFavorite(event.id); }}
                className="p-1.5 rounded-full bg-slate-950/30 hover:bg-slate-950/50 active:scale-90 transition-transform duration-150"
              >
                <Heart key={isFavorited ? 'fav' : 'unfav'} className={`w-4 h-4 animate-pop ${isFavorited ? 'fill-rose-400 text-rose-400' : 'text-white'}`} />
              </button>
            )}
            <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-white text-slate-900 shadow-xs">
              {event.price === 0 ? 'Free' : formatPrice(event.price)}
            </span>
          </div>
        </div>
        <h3 className="relative z-10 text-lg font-extrabold leading-snug tracking-tight line-clamp-2">{event.name}</h3>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
              <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            </span>
            <span className="truncate font-medium">{event.venue}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              </span>
              <span className="truncate">{formatEventDate(event.date_time)}</span>
            </span>
            {timingHint && <Badge variant="conference">{timingHint}</Badge>}
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 space-y-2 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                <Ticket className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                {isSoldOut ? '0 seats left' : isLowSeats ? `Only ${event.seats_available} seats left!` : `${event.seats_available} of ${totalSeats} seats`}
              </span>
              {isLowSeats && <Badge variant="warning" pulse>Few left</Badge>}
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div style={{ transform: `scaleX(${ratio})` }} className={`h-full w-full origin-left transition-transform duration-200 ease-out rounded-full ${isLowSeats ? 'bg-amber-500' : 'bg-indigo-600'}`} />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">{event.code}</span>
          <Button size="sm" variant={isDisabled ? 'secondary' : 'primary'} disabled={isDisabled} onClick={() => onBook(event)}>
            <Ticket className="w-3.5 h-3.5" />
            <span>{buttonLabel}</span>
            {!isDisabled && <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform duration-150" />}
          </Button>
        </div>
      </div>
    </article>
  );
}

export default memo(EventCard);
