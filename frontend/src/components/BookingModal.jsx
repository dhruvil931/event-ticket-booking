import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Ticket } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { CATEGORY_STYLES, formatPrice } from '../utils/formatters.js';
import Modal from './Modal.jsx';
import Button from './Button.jsx';

const CONFETTI_COLORS = ['bg-indigo-600', 'bg-sky-500', 'bg-blue-600', 'bg-emerald-500', 'bg-amber-500'];

// Displays a 3D booking stepper modal with checkmark, 1s CSS confetti, and QR ticket preview.
export default function BookingModal({
  event,
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
  isSuccess = false,
  confirmedBooking = null,
}) {
  const [tickets, setTickets] = useState(1);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    setTickets(1);
  }, [event?.id, isOpen]);

  useEffect(() => {
    if (!isSuccess) return setShowConfetti(false);
    setShowConfetti(true);
    const timer = setTimeout(() => setShowConfetti(false), 1000);
    return () => clearTimeout(timer);
  }, [isSuccess]);

  if (!event) return null;

  const maxSeats = Math.max(1, event.seats_available);
  const totalPrice = Number(event.price) * tickets;
  const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.concert;

  return (
    <Modal isOpen={isOpen} onClose={isSubmitting ? undefined : onClose} subtitle="Reserve Tickets" title={event.name}>
      {isSuccess ? (
        <div className="relative py-4 text-center space-y-4 overflow-hidden">
          {showConfetti && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32">
              {Array.from({ length: 20 }).map((_, i) => (
                <span
                  key={i}
                  style={{ left: `${(i * 5) % 95 + 2}%`, '--cx': `${((i % 5) - 2) * 18}px`, '--cr': `${(i * 47) % 360}deg` }}
                  className={`absolute top-0 w-2 h-2 rounded-xs animate-confetti ${CONFETTI_COLORS[i % CONFETTI_COLORS.length]}`}
                />
              ))}
            </div>
          )}

          <svg className="w-14 h-14 mx-auto text-emerald-500" viewBox="0 0 52 52" fill="none">
            <circle cx="26" cy="26" r="24" stroke="currentColor" strokeWidth="3" className="opacity-25" />
            <path d="M15 27l7 7 15-15" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="animate-checkmark" />
          </svg>
          <div>
            <p className="text-lg font-extrabold">Booking Confirmed!</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {confirmedBooking?.tickets || tickets} ticket(s) · {formatPrice(confirmedBooking?.total_price ?? totalPrice)}
            </p>
          </div>

          <div className="inline-flex flex-col items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="p-2 rounded-lg bg-white"><QRCodeSVG value={`STAGEPASS:${confirmedBooking?.id || event.id}:${event.code}`} size={76} /></div>
            <span className="text-[11px] font-mono text-slate-500">Pass #{confirmedBooking?.id || 'NEW'}</span>
          </div>

          <div className="flex justify-center gap-3 pt-1">
            <Button variant="secondary" onClick={onClose}>Done</Button>
            <Link to="/bookings" onClick={onClose}><Button>View My Bookings</Button></Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center gap-3 -mt-2">
            <img
              src={style.image}
              alt={style.label}
              className="w-11 h-11 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
            />
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{event.venue}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{style.label} · {formatPrice(event.price)} / ticket</p>
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Tickets</span>
              <p className="text-xs text-slate-500 dark:text-slate-400">{event.seats_available} seats available</p>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Decrease tickets" disabled={tickets <= 1 || isSubmitting}
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 active:scale-95 transition-transform duration-150">
                <Minus className="w-4 h-4" />
              </button>
              <span key={tickets} data-testid="ticket-count" className="w-8 text-center text-lg font-bold inline-block animate-pop">{tickets}</span>
              <button type="button" aria-label="Increase tickets" disabled={tickets >= maxSeats || isSubmitting}
                onClick={() => setTickets((prev) => Math.min(maxSeats, prev + 1))}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 active:scale-95 transition-transform duration-150">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Total Price</span>
            <span className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-400">{formatPrice(totalPrice)}</span>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button variant="secondary" disabled={isSubmitting} onClick={onClose}>Cancel</Button>
            <Button loading={isSubmitting} onClick={() => onConfirm(event.id, tickets)}>
              <Ticket className="w-4 h-4" />
              {isSubmitting ? 'Booking...' : 'Confirm Booking'}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
