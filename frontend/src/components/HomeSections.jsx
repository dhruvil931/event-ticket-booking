import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Lock, MapPin, QrCode, RefreshCw } from 'lucide-react';
import { CATEGORY_STYLES } from '../utils/formatters.js';
import ScrollReveal from './ScrollReveal.jsx';

const GUARANTEES = [
  { icon: Lock, title: 'Zero Overselling', desc: 'Atomic seat reservations lock your tickets in one transaction.' },
  { icon: QrCode, title: 'Instant QR Entry', desc: 'Every confirmed booking generates a scannable pass and .ics invite.' },
  { icon: RefreshCw, title: 'Easy Cancellation', desc: 'Cancel any upcoming confirmed pass to return seats immediately.' },
  { icon: CalendarCheck, title: 'Locked Price', desc: 'Your checkout total stays protected even if prices change later.' },
];

// Displays popular venues derived from events and platform booking guarantees.
export default function HomeSections({ events = [] }) {
  const venues = useMemo(() => {
    const venueStats = events.reduce((acc, ev) => {
      if (!acc[ev.venue]) acc[ev.venue] = { count: 0, grad: (CATEGORY_STYLES[ev.category] || CATEGORY_STYLES.concert).gradient };
      acc[ev.venue].count += 1;
      return acc;
    }, {});
    return Object.entries(venueStats).slice(0, 4);
  }, [events]);

  return (
    <div className="space-y-14">
      {venues.length > 0 && (
        <ScrollReveal className="space-y-4">
          <div>
            <h2 className="section-title font-extrabold">Popular Venues</h2>
            <p className="text-sm text-[var(--text-muted)]">Jump straight to events at top arenas and halls.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {venues.map(([venue, info], idx) => (
              <ScrollReveal key={venue} delay={idx * 40}>
                <Link
                  to={`/events?venue=${encodeURIComponent(venue)}`}
                  className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${info.grad} text-white p-5 shadow-soft hover:shadow-medium hover:-translate-y-1 transition-transform duration-150 flex items-center gap-3.5`}
                >
                  <div className="p-2.5 rounded-xl bg-white/15 border border-white/20 text-[#FBBF24] shrink-0"><MapPin className="w-5 h-5" /></div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{venue}</p>
                    <p className="text-xs text-white/85 font-num">{info.count} upcoming event{info.count > 1 ? 's' : ''}</p>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </ScrollReveal>
      )}

      <ScrollReveal className="space-y-4">
        <div>
          <h2 className="section-title font-extrabold">Why Book with StagePass</h2>
          <p className="text-sm text-[var(--text-muted)]">Built for speed, reliability, and stress-free event entry.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GUARANTEES.map(({ icon: Icon, title, desc }, idx) => (
            <ScrollReveal key={title} delay={idx * 40}>
              <div className="h-full rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-soft hover:-translate-y-0.5 transition-transform duration-150 space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[var(--surface-2)] text-[var(--primary)] flex items-center justify-center"><Icon className="w-5 h-5" /></div>
                <h3 className="font-bold text-sm text-[var(--text)]">{title}</h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </ScrollReveal>
    </div>
  );
}
