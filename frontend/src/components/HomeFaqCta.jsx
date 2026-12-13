import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronDown, Compass } from 'lucide-react';
import Button from './Button.jsx';
import ScrollReveal from './ScrollReveal.jsx';

const FAQS = [
  { q: 'How do I access my QR ticket after booking?', a: 'Open My Bookings from the top bar and click "Flip for QR" on any ticket card. You can also print a PDF copy or export a .ics calendar invite.' },
  { q: 'Can I cancel a booking and get seats returned?', a: 'Yes. Confirmed bookings can be cancelled anytime before the event starts from My Bookings, and seats return immediately.' },
  { q: 'What happens if an event price changes after I book?', a: 'Nothing changes for your pass—StagePass saves a price snapshot at the exact moment your booking confirms.' },
  { q: 'Can multiple people book the last remaining seats at once?', a: 'StagePass uses atomic database transactions, so seats decrement safely without ever overselling an event.' },
];

// Displays an interactive FAQ accordion and bottom midnight-navy CTA banner.
export default function HomeFaqCta() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="space-y-14">
      <ScrollReveal className="space-y-4">
        <h2 className="section-title font-extrabold">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <ScrollReveal key={item.q} index={idx}>
                <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-soft">
                  <button type="button" onClick={() => setOpenIdx(isOpen ? -1 : idx)} className="w-full flex items-center justify-between gap-3 text-left font-bold text-sm text-[var(--text)]">
                    <span>{item.q}</span>
                    <ChevronDown className={`w-4 h-4 text-[var(--text-muted)] shrink-0 transition-transform duration-base ease-smooth ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && <p className="mt-2.5 text-xs text-[var(--text-muted)] leading-relaxed">{item.a}</p>}
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </ScrollReveal>

      <ScrollReveal>
        <section className="relative overflow-hidden rounded-2xl bg-[#0A0F1F] p-8 sm:p-10 text-white shadow-lifted flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[var(--border)]">
          <div aria-hidden="true" style={{ background: 'radial-gradient(circle at 80% 30%, rgba(124,58,237,0.4), transparent 55%)' }} className="pointer-events-none absolute inset-0" />
          <div className="relative z-10 space-y-2 max-w-xl">
            <h2 className="section-title font-extrabold">Ready for your next live experience?</h2>
            <p className="text-sm text-slate-300">Browse upcoming shows, inspect the monthly calendar, or open your saved passes.</p>
          </div>
          <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
            <Link to="/events"><Button variant="accent"><Compass className="w-4 h-4" /> Browse All Events</Button></Link>
            <Link to="/calendar"><Button variant="secondary"><Calendar className="w-4 h-4" /> Open Calendar</Button></Link>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
