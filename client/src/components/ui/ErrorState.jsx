import { AlertTriangle, RotateCcw } from 'lucide-react';
import Button from './Button';

const ErrorState = ({
  title = 'Unable to load content',
  message = 'Please check your connection and try again.',
  onRetry,
  retryLabel = 'Try Again',
  className = '',
}) => (
  <div
    role="alert"
    className={`bg-white rounded-2xl border border-red-200 p-6 sm:p-8 text-center flex flex-col items-center justify-center ${className}`}
  >
    <div className="w-12 h-12 rounded-2xl bg-red-50 text-danger flex items-center justify-center mb-3">
      <AlertTriangle className="w-6 h-6" />
    </div>
    <h3 className="text-base font-bold text-ink mb-1">{title}</h3>
    <p className="text-xs sm:text-sm text-ink-secondary max-w-md mb-4">{message}</p>
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RotateCcw className="w-4 h-4" />
        {retryLabel}
      </Button>
    )}
  </div>
);

export default ErrorState;
