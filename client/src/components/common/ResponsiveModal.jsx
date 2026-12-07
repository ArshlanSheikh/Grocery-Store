import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Mobile-first overlay container: renders as a thumb-friendly bottom sheet
 * on mobile (<640px) and a centered dialog on tablet/desktop, with scroll lock
 * and viewport-safe internal scrolling.
 */
const ResponsiveModal = ({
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
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
    >
      <div
        className={`w-full ${maxWidthClass} bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[90dvh] overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle indicator */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-gray-300" aria-hidden="true" />
        </div>

        {!hideHeader && (
          <div className="px-4 sm:px-6 pt-2 pb-3 sm:py-4 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              {title && (
                <h3 className="text-base sm:text-lg font-extrabold text-ink truncate">{title}</h3>
              )}
              {subtitle && <p className="text-xs text-gray-500 truncate mt-0.5">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-10 h-10 rounded-full bg-surface hover:bg-gray-100 flex items-center justify-center text-gray-500 hover:text-ink shrink-0 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4">
          {children}
        </div>

        {footer && (
          <div className="border-t border-gray-100 bg-white px-4 sm:px-6 py-3 safe-pb-lg shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResponsiveModal;
