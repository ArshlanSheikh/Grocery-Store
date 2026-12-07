const VARIANTS = {
  neutral: 'bg-surface-subtle text-ink-secondary',
  primary: 'bg-primary-light text-primary-dark',
  accent: 'bg-accent text-white',
  'accent-soft': 'bg-accent-soft text-accent',
  warning: 'bg-amber-100 text-amber-900',
  danger: 'bg-red-50 text-danger',
  solid: 'bg-ink text-white',
};

const SIZES = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-1 text-xs',
};

const Badge = ({ children, variant = 'neutral', size = 'sm', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-sm font-bold leading-tight whitespace-nowrap ${
      VARIANTS[variant] || VARIANTS.neutral
    } ${SIZES[size] || SIZES.sm} ${className}`}
  >
    {children}
  </span>
);

export default Badge;
