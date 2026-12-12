const BADGE_VARIANTS = {
  concert: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
  conference: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  sports: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  theatre: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  success: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  warning: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  neutral: 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700',
  glass: 'bg-white/20 text-white border-white/25',
};

// Displays a themed status or category pill badge with optional soft pulse animation.
export default function Badge({
  children,
  variant = 'neutral',
  pulse = false,
  className = '',
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border transition-opacity duration-200 ${BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral} ${pulse ? 'animate-pulse-soft' : ''} ${className}`}
    >
      {children}
    </span>
  );
}
