const BADGE_VARIANTS = {
  concert: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
  conference: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  sports: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  theatre: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  success: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  warning: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35',
  neutral: 'bg-[var(--surface-2)] text-[var(--text-muted)] border-[var(--border)]',
  glass: 'bg-white/15 text-white border-white/25',
};

// Displays a themed status or category pill badge with accessible high contrast.
export default function Badge({ children, variant = 'neutral', pulse = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border transition-opacity duration-100 ${BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral} ${pulse ? 'ring-1 ring-[#F59E0B]/40' : ''} ${className}`}
    >
      {children}
    </span>
  );
}
