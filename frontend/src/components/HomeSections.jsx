import { Link } from 'react-router-dom';
import { CalendarCheck, Lock, MapPin, QrCode, RefreshCw } from 'lucide-react';
import { CATEGORY_STYLES } from '../utils/formatters.js';
import ScrollReveal from './ScrollReveal.jsx';

const GUARANTEES = [
  { icon: Lock, title: 'Zero Overselling', desc: 'Atomic seat reservations lock your tickets in one transaction.' },
  { icon: QrCode, title: 'Instant QR Entry', desc: 'Every confirmed booking generates a scannable pass and .ics invite.' },
  { icon: RefreshCw, title: 'Easy Cancellation', desc: 'Cancel any upcoming confirmed pass to return seats immediately.' },
  { icon: CalendarCheck, title: 'Locked Price', desc: 'Your checkout total stays protected even if event prices change later.' },
];

// Displays popular venues derived from upcoming events and platform booking guarantees.
export default function HomeSections({ events = [] }) {
  const venueStats = events.reduce((acc, ev) => {
    if (!acc[ev.venue]) {
      acc[ev.venue] = {
        count: 0,
        image: CATEGORY_STYLES[ev.category]?.image || '/images/venue-arena.jpg',
      };
    }
    acc[ev.venue].count += 1;
    return acc;
  }, {});
  const venues = Object.entries(venueStats).slice(0, 4);

  return (
    <div className="space-y-12">
      {venues.length > 0 && (
        <ScrollReveal variant="up" className="space-y-4">
          <div>
            <h2 className="text-2xl font-extrabold">Popular Venues</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Jump straight to events at top arenas and halls.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {venues.map(([venue, info], idx) => (
              <ScrollReveal key={venue} variant="zoom" delay={idx * 60}>
                <Link
                  to={`/events?venue=${encodeURIComponent(venue)}`}
                  className="group relative overflow-hidden rounded-2xl bg-slate-900 text-white min-h-[124px] p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-transform duration-150 flex items-end gap-3.5"
                >
                  <img
                    src={info.image}
                    alt={venue}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/25" />
                  <div className="relative z-10 p-2 rounded-xl bg-white/15 border border-white/20 text-amber-300 shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="relative z-10 min-w-0">
                    <p className="font-bold text-sm truncate">{venue}</p>
                    <p className="text-xs text-slate-200">{info.count} upcoming event{info.count > 1 ? 's' : ''}</p>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </ScrollReveal>
      )}

      <ScrollReveal variant="up" className="space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold">Why Book with StagePass</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Built for speed, reliability, and stress-free event entry.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GUARANTEES.map(({ icon: Icon, title, desc }, idx) => (
            <ScrollReveal key={title} variant="up" delay={idx * 60}>
              <div className="h-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm hover:-translate-y-0.5 transition-transform duration-150 space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm">{title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </ScrollReveal>
    </div>
  );
}
