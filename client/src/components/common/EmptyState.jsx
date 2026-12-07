import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

const EmptyState = ({
  icon: Icon = ShoppingBag,
  title = 'Nothing found',
  description = 'Try adjusting your filters or explore our fresh grocery categories.',
  actionLabel,
  actionTo,
  onAction,
}) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6 sm:p-10 text-center flex flex-col items-center justify-center">
    <div className="w-16 h-16 rounded-2xl bg-primary-light text-primary flex items-center justify-center mb-4">
      <Icon className="w-8 h-8" />
    </div>
    <h3 className="text-lg font-bold text-ink mb-1.5">{title}</h3>
    <p className="text-sm text-gray-500 max-w-md mb-6">{description}</p>
    {actionLabel && actionTo && (
      <Link
        to={actionTo}
        className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition"
      >
        {actionLabel}
      </Link>
    )}
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
