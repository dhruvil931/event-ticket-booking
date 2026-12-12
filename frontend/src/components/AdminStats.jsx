import { useEffect, useState } from 'react';
import { Calendar, DollarSign, Ticket } from 'lucide-react';

// Animates a number from 0 to target using requestAnimationFrame under 800 ms.
function useCountUp(target, duration = 650) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || target === 0) {
      setValue(target);
      return undefined;
    }

    let rafId;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * progress));
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return value;
}

// Displays animated summary stats cards for total events, seats sold, and revenue.
export default function AdminStats({ events }) {
  const totalEvents = events.length;
  const seatsSold = events.reduce((sum, e) => sum + Math.max(0, e.total_seats - e.seats_available), 0);
  const revenue = Math.round(
    events.reduce((sum, e) => sum + Math.max(0, e.total_seats - e.seats_available) * Number(e.price || 0), 0)
  );

  const animatedEvents = useCountUp(totalEvents);
  const animatedSeats = useCountUp(seatsSold);
  const animatedRevenue = useCountUp(revenue);

  const cards = [
    { label: 'Upcoming Events', value: animatedEvents, icon: Calendar, accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/15' },
    { label: 'Tickets Sold', value: animatedSeats, icon: Ticket, accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15' },
    { label: 'Est. Revenue', value: `$${animatedRevenue.toLocaleString()}`, icon: DollarSign, accent: 'text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-500/15' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
            <div className={`p-3 rounded-xl ${card.accent}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
              <p className="text-2xl font-extrabold mt-0.5">{card.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
