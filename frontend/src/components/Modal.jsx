import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const FOCUSABLE = 'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

// Displays a 3D animated portal dialog with backdrop blur, focus trap, and Esc handling.
export default function Modal({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-md', children }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusables = () => [...(panelRef.current?.querySelectorAll(FOCUSABLE) || [])];
    focusables()[0]?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') return onClose?.();
      if (e.key !== 'Tab') return;
      const list = focusables();
      if (!list.length) return;
      const [first, last] = [list[0], list[list.length - 1]];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden bg-[#0A0F1F]/70 backdrop-blur-md animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div
        ref={panelRef}
        className={`w-full ${maxWidth} overflow-hidden rounded-2xl bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] shadow-lifted p-6 animate-modal-3d`}
      >
        {(title || onClose) && (
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="min-w-0">
              {subtitle && <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">{subtitle}</p>}
              {title && <h2 className="text-xl font-bold mt-0.5 truncate">{title}</h2>}
            </div>
            {onClose && (
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-2)] transition-colors duration-150 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}
