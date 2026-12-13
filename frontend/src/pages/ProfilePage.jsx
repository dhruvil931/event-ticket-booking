import { useEffect, useState } from 'react';
import { Calendar, Lock, Mail, Ticket, User, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchProfileRequest, updateProfileRequest } from '../api/usersApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCountUp } from '../hooks/useCountUp.js';
import { formatEventDate, formatPrice, getErrorMessage } from '../utils/formatters.js';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';
import Skeleton from '../components/Skeleton.jsx';

// Displays the user's profile info, booking stats, name editor, and password change form.
export default function ProfilePage() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ ticketsBooked: 0, totalSpent: 0 });
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const animatedTickets = useCountUp(stats.ticketsBooked);
  const animatedSpent = useCountUp(Math.round(stats.totalSpent));

  useEffect(() => {
    const controller = new AbortController();
    fetchProfileRequest(controller.signal)
      .then((data) => {
        setProfile(data.user);
        setName(data.user.name);
        setStats(data.stats);
      })
      .catch((err) => {
        if (err?.code !== 'ERR_CANCELED' && err?.name !== 'CanceledError') toast.error(getErrorMessage(err, 'Failed to load profile'));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Name cannot be empty');
    setSavingName(true);
    try {
      const { user } = await updateProfileRequest({ name: name.trim() });
      setProfile(user);
      updateUser(user);
      toast.success('Name updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update name'));
    } finally {
      setSavingName(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || newPassword.length < 8) return toast.error('Enter current password and a new 8+ character password');
    setSavingPassword(true);
    try {
      await updateProfileRequest({ oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
      toast.success('Password changed');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not change password'));
    } finally {
      setSavingPassword(false);
    }
  };

  const inputClass = 'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';

  if (loading) return <main className="max-w-4xl mx-auto px-4 py-8 space-y-4"><Skeleton className="h-36 rounded-2xl" /><Skeleton className="h-56 rounded-2xl" /></main>;

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-slate-900 p-7 text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
        <img
          src="/images/cta-crowd.jpg"
          alt="Live event crowd backdrop"
          className="animate-ken-burns absolute inset-0 w-full h-full object-cover object-center"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-indigo-950/80 to-slate-950/75" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-white/15 border border-white/15"><User className="w-7 h-7" /></div>
          <div>
            <div className="flex items-center gap-2"><h1 className="text-2xl font-extrabold">{profile?.name}</h1><Badge variant="glass">{profile?.role}</Badge></div>
            <p className="text-sm text-indigo-100 inline-flex items-center gap-1.5 mt-1"><Mail className="w-3.5 h-3.5" />{profile?.email}</p>
            {profile?.created_at && <p className="text-xs text-indigo-100/80 inline-flex items-center gap-1.5 ml-4"><Calendar className="w-3.5 h-3.5" />Member since {formatEventDate(profile.created_at)}</p>}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ScrollReveal variant="zoom" className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"><Ticket className="w-5 h-5" /></div>
          <div><p className="text-xs text-slate-500">Tickets Booked</p><p className="text-2xl font-extrabold">{animatedTickets}</p></div>
        </ScrollReveal>
        <ScrollReveal variant="zoom" delay={70} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"><Wallet className="w-5 h-5" /></div>
          <div><p className="text-xs text-slate-500">Total Spent</p><p className="text-2xl font-extrabold">{formatPrice(animatedSpent)}</p></div>
        </ScrollReveal>
      </div>

      <ScrollReveal variant="up" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handleSaveName} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-bold">Edit Name</h2>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          <Button type="submit" loading={savingName}>Save Name</Button>
        </form>

        <form onSubmit={handleSavePassword} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2"><Lock className="w-4 h-4 text-indigo-500" /> Change Password</h2>
          <input type="password" placeholder="Current password" required value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className={inputClass} />
          <input type="password" placeholder="New password (min 8 chars)" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClass} />
          <Button type="submit" variant="secondary" loading={savingPassword}>Update Password</Button>
        </form>
      </ScrollReveal>
    </main>
  );
}
