import { CATEGORY_STYLES, formatPrice } from '../utils/formatters.js';

const BAR_COLORS = {
  concert: 'bg-[#8B5CF6]',
  conference: 'bg-[#0EA5E9]',
  sports: 'bg-[#10B981]',
  theatre: 'bg-[#F43F5E]',
};

// Displays a CSS bookings-per-category bar chart and revenue-by-event breakdown.
export default function AdminCharts({ bookingsByCategory = [], revenueByEvent = [] }) {
  const maxTickets = Math.max(1, ...bookingsByCategory.map((c) => c.tickets));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-soft space-y-4">
        <h2 className="text-base font-bold">Bookings by Category</h2>
        {bookingsByCategory.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-6 text-center">No confirmed bookings yet.</p>
        ) : (
          <div className="space-y-3">
            {bookingsByCategory.map((item) => {
              const ratio = Math.max(0.06, item.tickets / maxTickets);
              const label = CATEGORY_STYLES[item.category]?.label || item.category;
              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{label}</span>
                    <span className="font-num">{item.tickets} tickets · {formatPrice(item.revenue)}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[var(--surface-2)] overflow-hidden">
                    <div
                      style={{ transform: `scaleX(${ratio})` }}
                      className={`h-full w-full origin-left transition-transform duration-reveal ease-smooth rounded-full ${BAR_COLORS[item.category] || 'bg-[var(--primary)]'}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-soft space-y-4">
        <h2 className="text-base font-bold">Revenue by Event</h2>
        {revenueByEvent.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-6 text-center">No events found.</p>
        ) : (
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {revenueByEvent.slice(0, 6).map((item) => (
              <div key={item.eventId} className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-[var(--border)] text-sm">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{item.name}</p>
                  <p className="text-xs text-[var(--text-muted)] font-num">{item.code} · {item.ticketsSold} sold</p>
                </div>
                <span className="font-num font-bold shrink-0 text-[var(--accent)]">{formatPrice(item.revenue)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
