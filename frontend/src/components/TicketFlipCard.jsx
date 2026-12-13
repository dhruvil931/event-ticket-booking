import { useState } from 'react';
import { Calendar, CalendarPlus, MapPin, Printer, QrCode, RotateCcw, Ticket, XCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { CATEGORY_STYLES, formatEventDate, formatPrice } from '../utils/formatters.js';
import { downloadCalendarIcs } from '../utils/ticketUtils.js';
import Badge from './Badge.jsx';
import Button from './Button.jsx';

// Displays a realistic 3D flip ticket card with QR code, tear-off cancel effect, PDF print, and .ics export.
export default function TicketFlipCard({ booking, index = 0, onCancelClick }) {
  const [flipped, setFlipped] = useState(false);
  const isConfirmed = booking.status === 'confirmed';
  const canCancel = isConfirmed && new Date(booking.event_date).getTime() > Date.now();
  const style = CATEGORY_STYLES[booking.event_category] || CATEGORY_STYLES.concert;
  const qrValue = `STAGEPASS:${booking.id}:${booking.event_code || booking.event_id}`;

  return (
    <div style={{ animationDelay: `${Math.min(index * 30, 240)}ms` }} className="animate-fade-up perspective-1000">
      <div className={`relative min-h-[215px] flip-card-inner ${flipped ? 'is-flipped' : ''}`}>
        {/* Front Face */}
        <article
          className={`backface-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row overflow-hidden ${
            !isConfirmed ? 'opacity-75 grayscale-[35%]' : ''
          }`}
        >
          <div className={`relative w-full h-24 sm:w-32 sm:h-auto bg-gradient-to-b ${style.gradient} shrink-0 overflow-hidden`}>
            <img src={style.image} alt={style.label} loading="lazy" className="w-full h-full object-cover" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
            <span className="absolute bottom-2 left-2.5 text-[10px] font-bold uppercase tracking-wider text-white/95 bg-slate-950/55 px-2 py-0.5 rounded-md">
              {style.label}
            </span>
          </div>
          <div className="p-5 flex-1 space-y-2.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg font-bold">{booking.event_name}</h2>
              <Badge variant={isConfirmed ? 'success' : 'neutral'}>{booking.status}</Badge>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4 text-indigo-500" />{booking.event_venue}</span>
              <span className="inline-flex items-center gap-1.5"><Calendar className="w-4 h-4 text-indigo-500" />{formatEventDate(booking.event_date)}</span>
              <span className="inline-flex items-center gap-1.5"><Ticket className="w-4 h-4 text-indigo-500" />{booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}</span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-400">Pass #{booking.id} · Booked {formatEventDate(booking.booked_at)}</span>
              <button type="button" onClick={() => setFlipped(true)} className="no-print inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                <QrCode className="w-3.5 h-3.5" /> Flip for QR
              </button>
            </div>
          </div>

          <div className={`relative border-t sm:border-t-0 sm:border-l border-dashed border-slate-300 dark:border-slate-700 p-5 sm:w-48 flex sm:flex-col items-center sm:items-end justify-between gap-2 bg-slate-50/70 dark:bg-slate-950/40 ${!isConfirmed ? 'ticket-stub-torn' : ''}`}>
            <span aria-hidden="true" className="hidden sm:block w-4 h-4 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 absolute -top-2 -left-2" />
            <span aria-hidden="true" className="hidden sm:block w-4 h-4 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 absolute -bottom-2 -left-2" />
            <span className="text-xl font-extrabold text-indigo-700 dark:text-indigo-400">{formatPrice(booking.total_price)}</span>
            <div aria-hidden="true" className="hidden sm:flex gap-0.5 h-5 opacity-45">
              {[2, 1, 3, 1, 2, 1, 2, 3, 1, 2].map((w, i) => <span key={i} style={{ width: `${w * 2}px` }} className="bg-slate-700 dark:bg-slate-300 rounded-xs" />)}
            </div>
            {canCancel && (
              <Button size="sm" variant="secondary" onClick={() => onCancelClick(booking)} className="no-print !text-rose-600 dark:!text-rose-400">
                <XCircle className="w-3.5 h-3.5" /> Cancel
              </Button>
            )}
          </div>
        </article>

        {/* Back Face */}
        <article className="backface-hidden rotate-y-180 absolute inset-0 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-500/30 shadow-md p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-xs shrink-0">
              <QRCodeSVG value={qrValue} size={86} />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">StagePass Entry QR</p>
              <h3 className="font-bold text-base">{booking.event_name}</h3>
              <p className="text-xs text-slate-500">Booking #{booking.id} · {booking.tickets} ticket(s) · {formatPrice(booking.total_price)}</p>
              <p className="text-xs text-slate-400">{formatEventDate(booking.event_date)}</p>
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
