import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, CalendarClock, CheckCircle2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchMyBookings } from '../api/bookingsApi.js';
import { formatEventDate } from '../utils/formatters.js';

const SEEN_KEY = 'seen_notification_ids';
const UNREAD_KEY = 'unread_notifications';

// Derives confirmation, cancellation, and 24-hour reminder notifications from bookings.
function buildNotifications(bookings, nowMs = Date.now()) {
  const items = [];
  for (const b of bookings) {
    const eventMs = new Date(b.event_date).getTime();
    if (b.status === 'confirmed' && eventMs > nowMs && eventMs - nowMs <= 24 * 60 * 60 * 1000) {
      items.push({ id: `rem-${b.id}`, type: 'reminder', title: `Reminder: ${b.event_name}`, sub: `Starts within 24h · ${formatEventDate(b.event_date)}` });
    }
    if (b.status === 'cancelled') {
      items.push({ id: `can-${b.id}`, type: 'cancelled', title: `Cancelled: ${b.event_name}`, sub: `${b.tickets} ticket(s) returned` });
    } else {
      items.push({ id: `con-${b.id}`, type: 'confirmed', title: `Confirmed: ${b.event_name}`, sub: `${b.tickets} ticket(s) · ${formatEventDate(b.booked_at)}` });
    }
  }
  return items.slice(0, 8);
}

// Reads previously seen notification IDs from localStorage safely.
function getSeenIds() {
  try {
    return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

// Displays the notifications bell with booking-derived alerts and localStorage unread count.
export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(() => Number(localStorage.getItem(UNREAD_KEY) || 0));
  const menuRef = useRef(null);

  const syncNotifications = useCallback(async (signal) => {
    try {
      const bookings = await fetchMyBookings(signal);
      const nextItems = buildNotifications(bookings);
      setItems(nextItems);
      const seen = getSeenIds();
      const count = nextItems.filter((item) => !seen.has(item.id)).length;
      localStorage.setItem(UNREAD_KEY, String(count));
      setUnread(count);
    } catch {
      // Ignore transient/aborted network fetches for background bell sync.
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    syncNotifications(controller.signal);
    const onUpdate = () => syncNotifications();
    const onOutside = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false); };
    window.addEventListener('notifications-updated', onUpdate);
    document.addEventListener('mousedown', onOutside);
    return () => {
      controller.abort();
      window.removeEventListener('notifications-updated', onUpdate);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [syncNotifications]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      localStorage.setItem(SEEN_KEY, JSON.stringify(items.map((i) => i.id)));
      localStorage.setItem(UNREAD_KEY, '0');
      setUnread(0);
    }
  };

  const iconFor = (type) => {
    if (type === 'reminder') return <CalendarClock className="w-4 h-4 text-amber-500 shrink-0" />;
    if (type === 'cancelled') return <XCircle className="w-4 h-4 text-rose-500 shrink-0" />;
    return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />;
  };

  return (
    <div ref={menuRef} className="relative">
      <button type="button" aria-label="Notifications" onClick={handleToggle}
        className="relative w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-transform duration-150">
        <Bell className="w-4 h-4 text-slate-600 dark:text-slate-300" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-3 space-y-2 animate-scale-in z-50">
          <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Notifications</span>
            <Link to="/bookings" onClick={() => setOpen(false)} className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">View bookings</Link>
          </div>
          {items.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 p-3 text-center">No recent booking notifications.</p>
          ) : (
            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {items.map((item) => (
                <Link key={item.id} to="/bookings" onClick={() => setOpen(false)}
                  className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors duration-150">
                  {iconFor(item.type)}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{item.title}</p>
                    <p className="text-[11px] text-slate-400 truncate">{item.sub}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
