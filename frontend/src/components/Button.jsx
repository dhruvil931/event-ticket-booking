import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'brand-gradient text-white border border-white/15 shadow-[0_3px_0_0_rgba(49,46,129,0.55),0_10px_20px_-6px_rgba(79,70,229,0.4)] hover:brightness-110',
  accent:
    'bg-[#F59E0B] dark:bg-[#FBBF24] text-[#0F172A] border border-amber-300/60 shadow-[0_3px_0_0_rgba(180,83,9,0.55),0_10px_20px_-6px_rgba(245,158,11,0.38)] hover:brightness-105',
  secondary:
    'bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] shadow-[0_2px_0_0_rgba(15,23,42,0.08)] hover:bg-[var(--surface-2)]',
  danger:
    'bg-[var(--danger)] text-white border border-white/15 shadow-[0_3px_0_0_rgba(153,27,27,0.55),0_8px_16px_-6px_rgba(239,68,68,0.35)] hover:brightness-110',
  ghost:
    'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs rounded-xl',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-5 py-3 text-sm rounded-xl',
};

// Renders a tactile 3D button with layered lip shadow, 150 ms lift/press transforms, and loader.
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
    : 'cursor-pointer hover:-translate-y-0.5 active:translate-y-[1px] active:scale-[0.98]';

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`group/btn inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition-transform duration-100 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${motionClass} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
