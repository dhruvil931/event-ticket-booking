import { AlertTriangle } from 'lucide-react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';

// Displays a reusable confirmation modal for destructive actions like cancelling or deleting.
export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  isBusy = false,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal isOpen={isOpen} onClose={isBusy ? undefined : onCancel} maxWidth="max-w-sm">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold">{title}</h3>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="secondary" disabled={isBusy} onClick={onCancel}>
            Keep it
          </Button>
          <Button variant="danger" loading={isBusy} onClick={onConfirm}>
            {isBusy ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
