import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronDown, Compass } from 'lucide-react';
import Button from './Button.jsx';
import ScrollReveal from './ScrollReveal.jsx';

const FAQS = [
  {
    q: 'How do I access my QR ticket after booking?',
    a: 'Open My Bookings from the top bar and click "Flip for QR" on any ticket card. You can also print a PDF copy or export a .ics calendar invite.',
  },
  {
    q: 'Can I cancel a booking and get seats returned?',
    a: 'Yes. Confirmed bookings can be cancelled anytime before the event starts from My Bookings, and those seats immediately become available again.',
  },
  {
    q: 'What happens if an event price changes after I book?',
    a: 'Nothing changes for your pass—StagePass saves a price snapshot at the exact moment your booking is confirmed.',
  },
  {
    q: 'Can multiple people book the last remaining seats at once?',
    a: 'StagePass uses atomic database transactions, so seats are decremented safely without ever overselling an event.',
  },
];

// Displays an interactive FAQ accordion and bottom call-to-action banner on the Home page.
export default function HomeFaqCta() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="space-y-12">
      <ScrollReveal variant="up" className="space-y-4">
        <h2 className="text-2xl font-extrabold">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <ScrollReveal key={item.q} variant="up" delay={idx * 50}>
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left font-bold text-sm"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{item.a}</p>}
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </ScrollReveal>

      <ScrollReveal variant="zoom">
        <section className="relative overflow-hidden rounded-2xl bg-slate-900 p-8 sm:p-10 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <img
            src="/images/cta-crowd.jpg"
            alt="Live event audience cheering"
            loading="lazy"
            className="animate-ken-burns absolute inset-0 w-full h-full object-cover object-center"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-indigo-950/70" />
          <div className="relative z-10 space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold">Ready for your next live experience?</h2>
            <p className="text-sm text-slate-200">Browse all upcoming shows, check the monthly calendar, or manage your saved passes.</p>
          </div>
          <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
            <Link to="/events"><Button><Compass className="w-4 h-4" /> Browse All Events</Button></Link>
            <Link to="/calendar"><Button variant="secondary"><Calendar className="w-4 h-4" /> Open Calendar</Button></Link>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
