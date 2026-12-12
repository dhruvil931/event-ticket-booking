// Displays a GPU-composited shimmer loading placeholder block.
export default function Skeleton({ className = 'h-4 w-full rounded-lg' }) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden bg-slate-200/90 dark:bg-slate-800/90 skeleton-shimmer ${className}`}
    />
  );
}
