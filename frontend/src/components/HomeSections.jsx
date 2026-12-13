import { Link } from 'react-router-dom';
import { CalendarCheck, Lock, MapPin, QrCode, RefreshCw } from 'lucide-react';

const GUARANTEES = [
  { icon: Lock, title: 'Zero Overselling', desc: 'Atomic seat reservations lock your tickets in one transaction.' },
  { icon: QrCode, title: 'Instant QR Entry', desc: 'Every confirmed booking generates a scannable pass and .ics invite.' },
  { icon: RefreshCw, title: 'Easy Cancellation', desc: 'Cancel any upcoming confirmed pass to return seats immediately.' },
  { icon: CalendarCheck, title: 'Locked Price', desc: 'Your checkout total stays protected even if event prices change later.' },
];

// Displays popular venues derived from upcoming events and platform booking guarantees.
export default function HomeSections({ events = [] }) {
  const venueCounts = events.reduce((acc, ev) => {
    acc[ev.venue] = (acc[ev.venue] || 0) + 1;
    return acc;
  }, {});
  const venues = Object.entries(venueCounts).slice(0, 4);

  return (
    <div className="space-y-12">
      {venues.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-extrabold">Popular Venues</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Jump straight to events at top arenas and halls.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {venues.map(([venue, count]) => (
              <Link
                key={venue}
                to={`/events?venue=${encodeURIComponent(venue)}`}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-transform duration-150 flex items-center gap-3.5"
              >
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{venue}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{count} upcoming event{count > 1 ? 's' : ''}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold">Why Book with StagePass</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Built for speed, reliability, and stress-free event entry.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GUARANTEES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm">{title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
