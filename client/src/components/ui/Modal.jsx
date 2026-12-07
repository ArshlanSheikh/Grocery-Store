import { useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import Button from './Button';

/**
 * Mobile-first Modal / Bottom Sheet:
 * renders as a thumb-friendly bottom sheet on mobile (<640px)
 * and a centered dialog on sm+, with scroll lock and Escape support.
 */
export const Modal = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'sm:max-w-lg',
  children,
  footer,
  hideHeader = false,
}) => {
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/50 flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
    >
      <div
        className={`w-full ${maxWidthClass} bg-white rounded-t-2xl sm:rounded-2xl shadow-overlay flex flex-col max-h-[90dvh] overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-line" aria-hidden="true" />
        </div>

        {!hideHeader && (
          <div className="px-4 sm:px-6 pt-2 pb-3 sm:py-4 border-b border-line flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              {title && (
                <h3 className="text-base sm:text-lg font-extrabold text-ink truncate">{title}</h3>
              )}
              {subtitle && <p className="text-xs text-ink-muted truncate mt-0.5">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-10 h-10 rounded-full bg-surface-subtle hover:bg-line/70 flex items-center justify-center text-ink-secondary hover:text-ink shrink-0 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4">
          {children}
        </div>

        {footer && (
          <div className="border-t border-line bg-white px-4 sm:px-6 py-3 safe-pb-lg shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export const ConfirmModal = ({
  open,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) => (
  <Modal
    open={open}
    onClose={onClose}
    title={title}
    maxWidthClass="sm:max-w-sm"
    footer={
      <div className="grid grid-cols-2 gap-2.5">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant={variant} onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    }
  >
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 rounded-xl bg-red-50 text-danger flex items-center justify-center shrink-0">
        <AlertTriangle className="w-5 h-5" />
      </div>
      <p className="text-sm text-ink-secondary leading-relaxed pt-1">{message}</p>
    </div>
  </Modal>
);

export default Modal;
