import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'border border-white/15 bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 text-white shadow-[0_3px_0_0_rgba(30,58,138,0.6),0_8px_18px_-4px_rgba(37,99,235,0.38)] hover:from-indigo-600 hover:via-indigo-500 hover:to-blue-500',
  secondary:
    'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 shadow-[0_2px_0_0_rgba(148,163,184,0.35)] hover:bg-slate-50 dark:hover:bg-slate-800',
  danger:
    'border border-white/15 bg-gradient-to-r from-rose-700 to-red-700 text-white shadow-[0_3px_0_0_rgba(136,19,55,0.55),0_6px_14px_-4px_rgba(190,18,60,0.3)] hover:from-rose-600 hover:to-red-600',
  ghost:
    'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs rounded-xl',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-5 py-3 text-sm rounded-xl',
};

// Displays a raised 3D button with cursor pointer, snappy hover/press transforms, and loading spinner.
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading;
  const motionClass = isDisabled
    ? 'opacity-55 cursor-not-allowed'
    : 'cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.98]';

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`group/btn inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition-transform duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${motionClass} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
