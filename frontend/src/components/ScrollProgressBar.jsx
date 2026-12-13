// Renders a 3px scroll progress bar powered strictly by CSS animation-timeline: scroll().
export default function ScrollProgressBar() {
  return (
    <div
      aria-hidden="true"
      style={{ background: 'linear-gradient(90deg, var(--primary), var(--primary-2), var(--accent))' }}
      className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none hidden css-scroll-progress no-print"
    />
  );
}
