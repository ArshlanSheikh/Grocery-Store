import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from './Button';

const EmptyState = ({
  icon: Icon = ShoppingBag,
  title = 'Nothing found',
  description = 'Try adjusting your filters or explore our fresh grocery categories.',
  actionLabel,
  actionTo,
  onAction,
}) => (
  <div className="bg-white rounded-2xl border border-line p-6 sm:p-10 text-center flex flex-col items-center justify-center">
    <div className="w-14 h-14 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center mb-4">
      <Icon className="w-7 h-7" />
    </div>
    <h3 className="text-base sm:text-lg font-bold text-ink mb-1.5">{title}</h3>
    <p className="text-xs sm:text-sm text-ink-secondary max-w-md mb-5 leading-relaxed">
      {description}
    </p>
    {actionLabel && actionTo && (
      <Link to={actionTo} className="btn-primary">
        {actionLabel}
      </Link>
    )}
    {actionLabel && onAction && (
      <Button onClick={onAction}>{actionLabel}</Button>
    )}
  </div>
);

export default EmptyState;
