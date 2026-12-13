import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../utils/formatters.js';
import Button from '../components/Button.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validates login or registration form values and returns inline field errors.
function validateForm(isRegister, { name, email, password }) {
  const errors = {};
  if (isRegister && !name.trim()) errors.name = 'Name is required';
  if (!EMAIL_RE.test(email.trim())) errors.email = 'Please enter a valid email address';
  if (!password) errors.password = 'Password is required';
  else if (isRegister && password.length < 8) errors.password = 'Password must be at least 8 characters';
  return errors;
}

// Displays a floating-label input field with consistent focus ring and error styling.
function FloatingField({ id, label, type = 'text', value, onChange, error, rightSlot }) {
  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={type}
          placeholder=" "
          value={value}
          onChange={onChange}
          className="peer w-full px-3.5 pt-5 pb-2 pr-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-3.5 top-3.5 text-xs text-slate-500 transition-transform duration-150 origin-left -translate-y-2.5 scale-90 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-2.5 peer-focus:scale-90 peer-focus:text-indigo-500"
        >
          {label}
        </label>
        {rightSlot}
      </div>
      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
    </div>
  );
}

// Displays the split-screen login and registration experience with floating labels and error shake.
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
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-50 dark:bg-slate-950">
      <div className="hidden lg:flex relative overflow-hidden flex-col justify-between p-12 bg-slate-950 text-white">
        <img src="/images/login-stage.jpg" alt="Evening festival pavilion stage with lights" className="animate-ken-burns absolute inset-0 w-full h-full object-cover object-center" />
        <div aria-hidden="true" style={{ background: 'radial-gradient(circle at 30% 30%, rgba(251,191,36,0.16) 0%, transparent 55%)' }} className="animate-spotlight pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-indigo-950/75 to-slate-950/70" />
        <div className="relative z-10 flex items-center gap-3 font-extrabold text-2xl">
          <span className="p-2.5 rounded-2xl bg-white/15 border border-white/15"><Ticket className="w-6 h-6 text-amber-300" /></span>
          StagePass
        </div>
        <div className="space-y-4 max-w-md relative z-10">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 border border-white/15">
            <span className="relative flex h-2 w-2"><span className="animate-live-ping absolute inline-flex h-full w-full rounded-full bg-amber-400" /><span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" /></span>
            Live Events & Passes
          </span>
          <h1 className="text-4xl font-extrabold leading-tight">Book unforgettable live experiences in seconds.</h1>
          <p className="text-slate-200 leading-relaxed">Concerts, tech summits, stadium finals, and theatre — real-time seats with instant confirmation.</p>
        </div>
        <p className="relative z-10 text-xs text-slate-300">StagePass Ticketing Platform</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div key={shakeKey} className={`w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl p-8 space-y-6 ${shakeKey > 0 ? 'animate-shake' : 'animate-fade-up'}`}>
          <div>
            <h2 className="text-2xl font-extrabold">{isRegister ? 'Create your account' : 'Welcome back'}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {isRegister ? 'Sign up to browse and book live events.' : 'Enter your credentials to access your tickets.'}
            </p>
          </div>

          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            {isRegister && <FloatingField id="name" label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />}
            <FloatingField id="email" label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
            <FloatingField
              id="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              error={errors.password}
              rightSlot={
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />
            <Button type="submit" loading={submitting} className="w-full">{submitting ? 'Please wait...' : isRegister ? 'Register' : 'Sign in'}</Button>
          </form>

          <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => { setIsRegister((p) => !p); setErrors({}); setShakeKey(0); }}
              className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              {isRegister ? 'Already have an account? Back to login' : 'Create account'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
