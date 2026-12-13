import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Ticket } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { CATEGORY_STYLES, formatPrice } from '../utils/formatters.js';
import Modal from './Modal.jsx';
import Button from './Button.jsx';

const CONFETTI_COLORS = ['bg-[#4F46E5]', 'bg-[#7C3AED]', 'bg-[#F59E0B]', 'bg-[#10B981]', 'bg-[#0EA5E9]'];

// Displays a 3D booking stepper modal with spring ticket drop, checkmark SVG, and 1.8 s confetti.
export default function BookingModal({
  event, isOpen, onClose, onConfirm, isSubmitting, isSuccess = false, confirmedBooking = null,
}) {
  const [tickets, setTickets] = useState(1);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => { setTickets(1); }, [event?.id, isOpen]);

  useEffect(() => {
    if (!isSuccess) return setShowConfetti(false);
    setShowConfetti(true);
    const speed = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--speed')) || 1;
    const timer = setTimeout(() => setShowConfetti(false), 1800 * speed);
    return () => clearTimeout(timer);
  }, [isSuccess]);

  if (!event) return null;

  const maxSeats = Math.max(1, event.seats_available);
  const totalPrice = Number(event.price) * tickets;
  const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.concert;

  return (
    <Modal isOpen={isOpen} onClose={isSubmitting ? undefined : onClose} subtitle="Reserve Tickets" title={event.name}>
      {isSuccess ? (
        <div className="relative py-3 text-center space-y-4 overflow-hidden">
          {showConfetti && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-36">
              {Array.from({ length: 20 }).map((_, i) => (
                <span key={i} style={{ left: `${(i * 5) % 95 + 2}%`, '--cx': `${((i % 5) - 2) * 18}px`, '--cr': `${(i * 47) % 360}deg` }}
                  className={`absolute top-0 w-2 h-2 rounded-xs animate-confetti ${CONFETTI_COLORS[i % CONFETTI_COLORS.length]}`} />
              ))}
            </div>
          )}

          <svg className="w-12 h-12 mx-auto text-[var(--success)]" viewBox="0 0 52 52" fill="none">
            <circle cx="26" cy="26" r="24" stroke="currentColor" strokeWidth="3" className="opacity-25" />
            <path d="M15 27l7 7 15-15" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="animate-checkmark" />
          </svg>
          <div>
            <p className="text-lg font-extrabold">Booking Confirmed!</p>
            <p className="text-xs text-[var(--text-muted)] font-num">
              {confirmedBooking?.tickets || tickets} ticket(s) · {formatPrice(confirmedBooking?.total_price ?? totalPrice)}
            </p>
          </div>

          <div className="animate-ticket-drop inline-flex flex-col items-center gap-2 p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] shadow-soft">
            <div className="p-2 rounded-lg bg-white"><QRCodeSVG value={`STAGEPASS:${confirmedBooking?.id || event.id}:${event.code}`} size={76} /></div>
            <span className="font-num text-[11px] text-[var(--text-muted)]">Pass #{confirmedBooking?.id || 'NEW'}</span>
          </div>

          <div className="flex justify-center gap-3 pt-1">
            <Button variant="secondary" onClick={onClose}>Done</Button>
            <Link to="/bookings" onClick={onClose}><Button>View My Bookings</Button></Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center gap-3 -mt-2">
            <span className={`w-10 h-10 rounded-xl bg-gradient-to-br ${style.gradient} flex items-center justify-center text-white shrink-0`}><Ticket className="w-4 h-4" /></span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text)] truncate">{event.venue}</p>
              <p className="text-xs text-[var(--text-muted)] font-num">{style.label} · {formatPrice(event.price)} / ticket</p>
            </div>
          </div>

          <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--border)] p-4 flex items-center justify-between">
            <div>
              <span className="text-sm font-semibold text-[var(--text)]">Tickets</span>
              <p className="text-xs text-[var(--text-muted)] font-num">{event.seats_available} seats available</p>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Decrease tickets" disabled={tickets <= 1 || isSubmitting}
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                className="p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] disabled:opacity-40 active:scale-95 transition-transform duration-fast ease-smooth">
                <Minus className="w-4 h-4" />
              </button>
              <span key={tickets} data-testid="ticket-count" className="font-num w-8 text-center text-lg font-bold inline-block animate-pop">{tickets}</span>
              <button type="button" aria-label="Increase tickets" disabled={tickets >= maxSeats || isSubmitting}
                onClick={() => setTickets((prev) => Math.min(maxSeats, prev + 1))}
                className="p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] disabled:opacity-40 active:scale-95 transition-transform duration-fast ease-smooth">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm pt-2 border-t border-[var(--border)]">
            <span className="text-[var(--text-muted)]">Total Price</span>
            <span className="font-num text-2xl font-extrabold text-[var(--primary)]">{formatPrice(totalPrice)}</span>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button variant="secondary" disabled={isSubmitting} onClick={onClose}>Cancel</Button>
            <Button variant="accent" loading={isSubmitting} onClick={() => onConfirm(event.id, tickets)}>
              <Ticket className="w-4 h-4" />
              {isSubmitting ? 'Booking...' : 'Confirm Booking'}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
