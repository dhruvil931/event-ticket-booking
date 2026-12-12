import { useEffect, useRef, useState } from 'react';
import { Bell, CalendarClock } from 'lucide-react';
import { Link } from 'react-router-dom';

// Displays the notifications bell button with unread badge and dropdown preview.
export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(() => Number(localStorage.getItem('unread_notifications') || 0));
  const menuRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    const onSync = () => setUnread(Number(localStorage.getItem('unread_notifications') || 0));
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('notifications-updated', onSync);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('notifications-updated', onSync);
    };
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) {
      localStorage.setItem('unread_notifications', '0');
      setUnread(0);
    }
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Notifications"
        onClick={handleToggle}
        className="relative w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-transform duration-150"
      >
        <Bell className="w-4 h-4 text-slate-600 dark:text-slate-300" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-3 space-y-2 animate-scale-in z-50">
          <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Notifications</span>
            <Link to="/bookings" onClick={() => setOpen(false)} className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              View bookings
            </Link>
          </div>
          <div className="flex items-center gap-2.5 p-2 rounded-xl text-xs text-slate-500 dark:text-slate-400">
            <CalendarClock className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>Booking updates and 24h event reminders appear here.</span>
          </div>
        </div>
      )}
    </div>
  );
}
