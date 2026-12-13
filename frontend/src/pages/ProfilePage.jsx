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

  const animatedTickets = useCountUp(stats.ticketsBooked, 600);
  const animatedSpent = useCountUp(Math.round(stats.totalSpent), 600);

  useEffect(() => {
    const controller = new AbortController();
    fetchProfileRequest(controller.signal)
      .then((data) => { setProfile(data.user); setName(data.user.name); setStats(data.stats); })
      .catch((err) => { if (err?.code !== 'ERR_CANCELED' && err?.name !== 'CanceledError') toast.error(getErrorMessage(err, 'Failed to load profile')); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Name cannot be empty');
    setSavingName(true);
    try {
      const { user } = await updateProfileRequest({ name: name.trim() });
      setProfile(user); updateUser(user);
      toast.success('Name updated');
    } catch (err) { toast.error(getErrorMessage(err, 'Could not update name')); }
    finally { setSavingName(false); }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || newPassword.length < 8) return toast.error('Enter current password and a new 8+ character password');
    setSavingPassword(true);
    try {
      await updateProfileRequest({ oldPassword, newPassword });
      setOldPassword(''); setNewPassword('');
      toast.success('Password changed');
    } catch (err) { toast.error(getErrorMessage(err, 'Could not change password')); }
    finally { setSavingPassword(false); }
  };

  const inputClass = 'w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]';

  if (loading) return <main className="max-w-4xl mx-auto px-4 py-8 space-y-4"><Skeleton className="h-36 rounded-2xl" /><Skeleton className="h-56 rounded-2xl" /></main>;

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-[#0A0F1F] p-7 text-white shadow-lifted border border-[var(--border)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-hero-grid opacity-60" />
        <div aria-hidden="true" style={{ background: 'radial-gradient(circle at 80% 25%, rgba(124,58,237,0.42), transparent 55%)' }} className="pointer-events-none absolute inset-0" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="p-3.5 rounded-2xl brand-gradient text-white shadow-soft"><User className="w-7 h-7" /></div>
          <div>
            <div className="flex items-center gap-2"><h1 className="text-2xl font-extrabold">{profile?.name}</h1><Badge variant="glass">{profile?.role}</Badge></div>
            <p className="text-sm text-slate-300 inline-flex items-center gap-1.5 mt-1"><Mail className="w-3.5 h-3.5" />{profile?.email}</p>
            {profile?.created_at && <p className="text-xs text-slate-400 inline-flex items-center gap-1.5 ml-4"><Calendar className="w-3.5 h-3.5" />Member since {formatEventDate(profile.created_at)}</p>}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ScrollReveal className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-soft flex items-center gap-4">
          <div className="p-3 rounded-xl bg-[var(--surface-2)] text-[var(--primary)]"><Ticket className="w-5 h-5" /></div>
          <div><p className="text-xs text-[var(--text-muted)]">Tickets Booked</p><p className="font-num text-2xl font-extrabold">{animatedTickets}</p></div>
        </ScrollReveal>
        <ScrollReveal delay={40} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-soft flex items-center gap-4">
          <div className="p-3 rounded-xl bg-[var(--surface-2)] text-[var(--success)]"><Wallet className="w-5 h-5" /></div>
          <div><p className="text-xs text-[var(--text-muted)]">Total Spent</p><p className="font-num text-2xl font-extrabold text-[var(--accent)]">{formatPrice(animatedSpent)}</p></div>
        </ScrollReveal>
      </div>

      <ScrollReveal className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handleSaveName} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-soft space-y-4">
          <h2 className="text-lg font-bold">Edit Name</h2>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          <Button type="submit" loading={savingName}>Save Name</Button>
        </form>
        <form onSubmit={handleSavePassword} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-soft space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2"><Lock className="w-4 h-4 text-[var(--primary)]" /> Change Password</h2>
          <input type="password" placeholder="Current password" required value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className={inputClass} />
          <input type="password" placeholder="New password (min 8 chars)" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClass} />
          <Button type="submit" variant="secondary" loading={savingPassword}>Update Password</Button>
        </form>
      </ScrollReveal>
    </main>
  );
}
