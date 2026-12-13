import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../utils/formatters.js';
import Button from '../components/Button.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FLOATING_PASSES = [
  { tag: 'CONCERT', title: 'Neon Skyline Tour', seat: 'ROW A · 12', grad: 'from-[#8B5CF6] to-indigo-700', pos: 'top-2 left-0 rotate-[-7deg]', tz: '24px' },
  { tag: 'SPORTS', title: 'City Derby Finals', seat: 'VIP BOX · 4', grad: 'from-[#10B981] to-teal-700', pos: 'bottom-2 right-0 rotate-[7deg]', tz: '54px' },
];

// Validates login or registration form values and returns inline field errors.
function validateForm(isRegister, { name, email, password }) {
  const errors = {};
  if (isRegister && !name.trim()) errors.name = 'Name is required';
  if (!EMAIL_RE.test(email.trim())) errors.email = 'Please enter a valid email address';
  if (!password) errors.password = 'Password is required';
  else if (isRegister && password.length < 8) errors.password = 'Password must be at least 8 characters';
  return errors;
}

// Displays a floating-label input field with accessible tokens and inline error message.
function FloatingField({ id, label, type = 'text', value, onChange, error, rightSlot }) {
  return (
    <div>
      <div className="relative">
        <input
          id={id} type={type} placeholder=" " value={value} onChange={onChange}
          className="peer w-full px-3.5 pt-5 pb-2 pr-10 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        <label htmlFor={id} className="pointer-events-none absolute left-3.5 top-3.5 text-xs text-[var(--text-muted)] transition-transform duration-150 origin-left -translate-y-2.5 scale-90 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-2.5 peer-focus:scale-90 peer-focus:text-[var(--primary)]">
          {label}
        </label>
        {rightSlot}
      </div>
      {error && <p className="mt-1 text-xs text-[var(--danger)]">{error}</p>}
    </div>
  );
}

// Displays split-screen auth with a midnight-navy 3D floating tickets showcase panel.
export default function LoginPage() {
  const { token, login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  if (token) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validateForm(isRegister, form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return setShakeKey((k) => k + 1);
    setSubmitting(true);
    try {
      if (isRegister) {
        await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
        toast.success('Account created! Welcome to StagePass.');
      } else {
        await login({ email: form.email.trim(), password: form.password });
        toast.success('Welcome back!');
      }
      navigate('/');
    } catch (err) {
      setShakeKey((k) => k + 1);
      toast.error(getErrorMessage(err, 'Authentication failed'));
    } finally { setSubmitting(false); }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[var(--bg)] text-[var(--text)]">
      <div className="hidden lg:flex relative overflow-hidden flex-col justify-between p-12 bg-[#0A0F1F] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-hero-grid opacity-70" />
        <div aria-hidden="true" style={{ background: 'radial-gradient(circle at 20% 25%, rgba(79,70,229,0.45), transparent 55%), radial-gradient(circle at 80% 80%, rgba(124,58,237,0.35), transparent 50%)' }} className="pointer-events-none absolute inset-0" />

        <div className="relative z-10 flex items-center gap-3 font-extrabold text-2xl">
          <span className="p-2.5 rounded-2xl brand-gradient text-white shadow-soft"><Ticket className="w-6 h-6" /></span>
          StagePass
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#FBBF24]">
            <Sparkles className="w-3.5 h-3.5" /> Live Events &amp; Passes
          </span>
          <h1 className="text-4xl font-extrabold leading-tight">Book unforgettable live experiences in seconds.</h1>
          <div className="relative h-44 perspective-1000 preserve-3d">
            {FLOATING_PASSES.map((p) => (
              <div key={p.tag} style={{ transform: `translate3d(0,0,${p.tz}) rotate(${p.tag === 'CONCERT' ? '-7deg' : '7deg'})` }} className={`absolute ${p.pos} w-64 rounded-2xl bg-gradient-to-br ${p.grad} p-4 border border-white/20 shadow-lifted`}>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/80">{p.tag}</p>
                <p className="font-extrabold mt-1">{p.title}</p>
                <p className="text-xs font-num text-[#FBBF24] mt-3">{p.seat}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-xs text-slate-400">StagePass Ticketing Platform</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div key={shakeKey} className={`w-full max-w-md rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-medium p-8 space-y-6 ${shakeKey > 0 ? 'animate-shake' : 'animate-fade-up'}`}>
          <div>
            <h2 className="text-2xl font-extrabold">{isRegister ? 'Create your account' : 'Welcome back'}</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">{isRegister ? 'Sign up to browse and book live events.' : 'Enter your credentials to access your tickets.'}</p>
          </div>
          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            {isRegister && <FloatingField id="name" label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />}
            <FloatingField id="email" label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
            <FloatingField
              id="password" label="Password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password}
              rightSlot={
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((p) => !p)} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[var(--text-muted)] hover:text-[var(--text)]">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />
            <Button type="submit" loading={submitting} className="w-full">{submitting ? 'Please wait...' : isRegister ? 'Register' : 'Sign in'}</Button>
          </form>
          <div className="text-center pt-2 border-t border-[var(--border)]">
            <button type="button" onClick={() => { setIsRegister((p) => !p); setErrors({}); setShakeKey(0); }} className="text-sm font-semibold text-[var(--primary)] hover:underline">
              {isRegister ? 'Already have an account? Back to login' : 'Create account'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
