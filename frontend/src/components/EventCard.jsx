import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Heart, MapPin, Mic2, Music, Theater, Ticket, Trophy } from 'lucide-react';
import { CATEGORY_STYLES, formatEventDate, formatPrice, getEventTimingHint } from '../utils/formatters.js';
import { useTilt } from '../hooks/useTilt.js';
import Badge from './Badge.jsx';
import Button from './Button.jsx';

const CATEGORY_ICONS = { concert: Music, conference: Mic2, sports: Trophy, theatre: Theater };

// Displays a 10-deg tilting event card with 8 px lift, CSS gradient banner, and amber CTA.
function EventCard({ event, onBook, onToggleFavorite, isFavorited = false, index = 0 }) {
  const { ref, tiltHandlers } = useTilt(10);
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
      ref={ref}
      {...tiltHandlers}
      style={{ '--i': index }}
      className="tilt-card animate-fade-up relative rounded-2xl overflow-hidden bg-[var(--surface)] border border-[var(--border)] shadow-soft hover:shadow-lifted hover:-translate-y-2 flex flex-col"
    >
      <div aria-hidden="true" className="tilt-glare pointer-events-none absolute inset-0 z-20" />

      <Link to={`/events/${event.id}`} className={`relative overflow-hidden bg-gradient-to-br ${style.gradient} p-5 min-h-[132px] text-white flex flex-col justify-between gap-3`}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-hero-grid opacity-55" />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <Badge variant="glass"><CategoryIcon className="w-3 h-3" />{style.label}</Badge>
          <div className="flex items-center gap-2">
            {onToggleFavorite && (
              <button
                type="button"
                aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleFavorite(event.id); }}
                className="p-1.5 rounded-full bg-slate-950/35 hover:bg-slate-950/55 active:scale-90 transition-transform duration-fast ease-smooth"
              >
                <Heart key={isFavorited ? 'fav' : 'unfav'} className={`w-4 h-4 animate-pop ${isFavorited ? 'fill-rose-400 text-rose-400' : 'text-white'}`} />
              </button>
            )}
            <span className="font-num text-xs font-bold px-2.5 py-1 rounded-lg bg-[#0A0F1F]/80 text-[#FBBF24] border border-white/15">
              {event.price === 0 ? 'Free' : formatPrice(event.price)}
            </span>
          </div>
        </div>
        <h3 className="relative z-10 text-lg font-extrabold leading-snug tracking-tight line-clamp-2">{event.name}</h3>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4 relative z-10">
        <div className="space-y-3 text-sm text-[var(--text-muted)]">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[var(--surface-2)] flex items-center justify-center shrink-0">
              <MapPin className="w-3.5 h-3.5 text-[var(--primary)]" />
            </span>
            <span className="truncate font-medium text-[var(--text)]">{event.venue}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-[var(--surface-2)] flex items-center justify-center shrink-0">
                <Calendar className="w-3.5 h-3.5 text-[var(--primary)]" />
              </span>
              <span className="truncate">{formatEventDate(event.date_time)}</span>
            </span>
            {timingHint && <Badge variant="conference">{timingHint}</Badge>}
          </div>

          <div className="rounded-xl bg-[var(--surface-2)] p-3 space-y-2 border border-[var(--border)]">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[var(--text)] font-num">
                <Ticket className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                {isSoldOut ? '0 seats left' : isLowSeats ? `Only ${event.seats_available} seats left!` : `${event.seats_available} of ${totalSeats} seats`}
              </span>
              {isLowSeats && <Badge variant="warning">Few left</Badge>}
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden">
              <div style={{ transform: `scaleX(${ratio})` }} className={`h-full w-full origin-left transition-transform duration-base ease-smooth rounded-full ${isLowSeats ? 'bg-[var(--accent)]' : 'bg-[var(--primary)]'}`} />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-dashed border-[var(--border)] flex items-center justify-between gap-3">
          <span className="font-num text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--text-muted)]">{event.code}</span>
          <Button size="sm" variant={isDisabled ? 'secondary' : 'accent'} disabled={isDisabled} onClick={() => onBook(event)}>
            <Ticket className="w-3.5 h-3.5" />
            <span>{buttonLabel}</span>
            {!isDisabled && <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform duration-fast ease-smooth" />}
          </Button>
        </div>
      </div>
    </article>
  );
}

export default memo(EventCard);
