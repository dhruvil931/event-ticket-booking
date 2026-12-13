import { useState } from 'react';
import { Calendar, CalendarPlus, MapPin, Printer, QrCode, RotateCcw, Ticket, XCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { CATEGORY_STYLES, formatEventDate, formatPrice } from '../utils/formatters.js';
import { downloadCalendarIcs } from '../utils/ticketUtils.js';
import Badge from './Badge.jsx';
import Button from './Button.jsx';

// Displays a realistic 450 ms 3D flip ticket card with tear-off cancel, QR, PDF, and .ics export.
export default function TicketFlipCard({ booking, index = 0, onCancelClick }) {
  const [flipped, setFlipped] = useState(false);
  const isConfirmed = booking.status === 'confirmed';
  const canCancel = isConfirmed && new Date(booking.event_date).getTime() > Date.now();
  const style = CATEGORY_STYLES[booking.event_category] || CATEGORY_STYLES.concert;
  const qrValue = `STAGEPASS:${booking.id}:${booking.event_code || booking.event_id}`;

  return (
    <div style={{ animationDelay: `${Math.min(index * 40, 240)}ms` }} className="animate-fade-up perspective-1000">
      <div className={`relative min-h-[210px] flip-card-inner ${flipped ? 'is-flipped' : ''}`}>
        <article className={`backface-hidden rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-soft flex flex-col sm:flex-row overflow-hidden ${!isConfirmed ? 'opacity-75 grayscale-[45%]' : ''}`}>
          <div className={`w-full h-2.5 sm:w-3 sm:h-auto bg-gradient-to-b ${style.gradient} shrink-0`} />
          <div className="p-5 flex-1 space-y-2.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg font-bold text-[var(--text)]">{booking.event_name}</h2>
              <Badge variant={isConfirmed ? 'success' : 'neutral'}>{booking.status}</Badge>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[var(--primary)]" />{booking.event_venue}</span>
              <span className="inline-flex items-center gap-1.5"><Calendar className="w-4 h-4 text-[var(--primary)]" />{formatEventDate(booking.event_date)}</span>
              <span className="inline-flex items-center gap-1.5 font-num"><Ticket className="w-4 h-4 text-[var(--primary)]" />{booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}</span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-[var(--text-muted)] font-num">Pass #{booking.id} · Booked {formatEventDate(booking.booked_at)}</span>
              <button type="button" onClick={() => setFlipped(true)} className="no-print inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline">
                <QrCode className="w-3.5 h-3.5" /> Flip for QR
              </button>
            </div>
          </div>

          <div className={`relative border-t sm:border-t-0 sm:border-l border-dashed border-[var(--border)] p-5 sm:w-48 flex sm:flex-col items-center sm:items-end justify-between gap-2 bg-[var(--surface-2)] ${!isConfirmed ? 'ticket-stub-torn' : ''}`}>
            <span aria-hidden="true" className="hidden sm:block w-4 h-4 rounded-full bg-[var(--bg)] border border-[var(--border)] absolute -top-2 -left-2" />
            <span aria-hidden="true" className="hidden sm:block w-4 h-4 rounded-full bg-[var(--bg)] border border-[var(--border)] absolute -bottom-2 -left-2" />
            <span className="font-num text-xl font-extrabold text-[var(--accent)]">{formatPrice(booking.total_price)}</span>
            <div aria-hidden="true" className="hidden sm:flex gap-0.5 h-5 opacity-45">
              {[2, 1, 3, 1, 2, 1, 2, 3, 1, 2].map((w, i) => <span key={i} style={{ width: `${w * 2}px` }} className="bg-[var(--text)] rounded-xs" />)}
            </div>
            {canCancel && (
              <Button size="sm" variant="secondary" onClick={() => onCancelClick(booking)} className="no-print !text-[var(--danger)]">
                <XCircle className="w-3.5 h-3.5" /> Cancel
              </Button>
            )}
          </div>
        </article>

        <article className="backface-hidden rotate-y-180 absolute inset-0 rounded-2xl bg-[var(--surface)] border border-[var(--primary)]/40 shadow-medium p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-2.5 rounded-xl bg-white border border-[var(--border)] shadow-xs shrink-0"><QRCodeSVG value={qrValue} size={86} /></div>
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">StagePass Entry QR</p>
              <h3 className="font-bold text-base text-[var(--text)]">{booking.event_name}</h3>
              <p className="text-xs text-[var(--text-muted)] font-num">Booking #{booking.id} · {booking.tickets} ticket(s) · {formatPrice(booking.total_price)}</p>
              <p className="text-xs text-[var(--text-muted)]">{formatEventDate(booking.event_date)}</p>
            </div>
          </div>
          <div className="no-print flex flex-wrap items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => downloadCalendarIcs(booking)}><CalendarPlus className="w-3.5 h-3.5" /> .ics</Button>
            <Button size="sm" variant="secondary" onClick={() => window.print()}><Printer className="w-3.5 h-3.5" /> Print PDF</Button>
            <Button size="sm" variant="ghost" onClick={() => setFlipped(false)}><RotateCcw className="w-3.5 h-3.5" /> Front</Button>
          </div>
        </article>
      </div>
    </div>
  );
}
