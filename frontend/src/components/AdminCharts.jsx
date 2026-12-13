import { CATEGORY_STYLES, formatPrice } from '../utils/formatters.js';

const BAR_COLORS = {
  concert: 'bg-violet-500',
  conference: 'bg-sky-500',
  sports: 'bg-emerald-500',
  theatre: 'bg-rose-500',
};

// Displays a CSS bookings-per-category bar chart and revenue-by-event breakdown.
export default function AdminCharts({ bookingsByCategory = [], revenueByEvent = [] }) {
  const maxTickets = Math.max(1, ...bookingsByCategory.map((c) => c.tickets));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
        <h2 className="text-base font-bold">Bookings by Category</h2>
        {bookingsByCategory.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">No confirmed bookings yet.</p>
        ) : (
          <div className="space-y-3">
            {bookingsByCategory.map((item) => {
              const ratio = Math.max(0.06, item.tickets / maxTickets);
              const label = CATEGORY_STYLES[item.category]?.label || item.category;
              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{label}</span>
                    <span>{item.tickets} tickets · {formatPrice(item.revenue)}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      style={{ transform: `scaleX(${ratio})` }}
                      className={`h-full w-full origin-left transition-transform duration-300 ease-out rounded-full ${BAR_COLORS[item.category] || 'bg-indigo-500'}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
        <h2 className="text-base font-bold">Revenue by Event</h2>
        {revenueByEvent.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">No events found.</p>
        ) : (
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {revenueByEvent.slice(0, 6).map((item) => (
              <div key={item.eventId} className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-slate-100 dark:border-slate-800 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{item.name}</p>
                  <p className="text-xs text-slate-400">{item.code} · {item.ticketsSold} sold</p>
                </div>
                <span className="font-bold shrink-0">{formatPrice(item.revenue)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
