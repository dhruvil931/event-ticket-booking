import { Calendar, IndianRupee, Ticket, Users } from 'lucide-react';
import { useCountUp } from '../hooks/useCountUp.js';
import { formatPrice } from '../utils/formatters.js';

// Displays 4 animated summary cards for events, tickets sold, revenue, and active users.
export default function AdminStats({ summary }) {
  const totalEvents = useCountUp(summary?.totalEvents ?? 0);
  const ticketsSold = useCountUp(summary?.ticketsSold ?? 0);
  const revenue = useCountUp(Math.round(summary?.revenue ?? 0));
  const activeUsers = useCountUp(summary?.activeUsers ?? 0);

  const cards = [
    { label: 'Total Events', value: totalEvents, icon: Calendar, accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/15' },
    { label: 'Tickets Sold', value: ticketsSold, icon: Ticket, accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15' },
    { label: 'Confirmed Revenue', value: formatPrice(revenue), icon: IndianRupee, accent: 'text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-500/15' },
    { label: 'Active Users', value: activeUsers, icon: Users, accent: 'text-sky-600 dark:text-sky-400 bg-sky-500/15' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, accent }) => (
        <div key={label} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
          <div className={`p-3 rounded-xl ${accent}`}><Icon className="w-5 h-5" /></div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
            <p className="text-2xl font-extrabold mt-0.5">{value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
