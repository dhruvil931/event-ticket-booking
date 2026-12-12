import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, LogOut, Ticket, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Badge from './Badge.jsx';

// Displays the user profile dropdown menu with links to Profile, Bookings, Favorites, and Logout.
export default function ProfileMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  const itemClass =
    'flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150';

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Profile menu"
        onClick={() => setOpen((p) => !p)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-slate-900 text-sm border border-slate-200/70 dark:border-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-800 active:scale-95 transition-transform duration-150"
      >
        <User className="w-4 h-4 text-indigo-500" />
        <span className="font-semibold max-w-[110px] truncate">{user?.name}</span>
        {user?.role === 'admin' && <Badge variant="concert">Admin</Badge>}
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-2 space-y-1 animate-scale-in z-50">
          <Link to="/profile" onClick={() => setOpen(false)} className={itemClass}>
            <User className="w-4 h-4 text-indigo-500" /> My Profile
          </Link>
          <Link to="/bookings" onClick={() => setOpen(false)} className={itemClass}>
            <Ticket className="w-4 h-4 text-indigo-500" /> My Bookings
          </Link>
          <Link to="/favorites" onClick={() => setOpen(false)} className={itemClass}>
            <Heart className="w-4 h-4 text-rose-500" /> Favorites
          </Link>
          <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors duration-150"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
