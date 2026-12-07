import { forwardRef } from 'react';

const VARIANTS = {
  primary: 'bg-primary-dark text-white hover:bg-primary border border-transparent',
  secondary: 'bg-surface-subtle text-ink hover:bg-line/70 border border-transparent',
  outline: 'bg-white text-ink border border-line hover:border-primary hover:text-primary-dark',
  ghost: 'bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink border border-transparent',
  danger: 'bg-danger text-white hover:bg-red-700 border border-transparent',
  soft: 'bg-primary-light text-primary-dark border border-primary/20 hover:bg-primary hover:text-white',
};

const SIZES = {
  sm: 'min-h-[38px] px-3 py-1.5 text-xs rounded-lg',
  md: 'min-h-[44px] px-4 py-2.5 text-sm rounded-xl',
  lg: 'min-h-[48px] px-6 py-3 text-sm rounded-xl',
};

const Button = forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      disabled = false,
      type = 'button',
      className = '',
      ...props
    },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-bold transition active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none select-none ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  )
);

Button.displayName = 'Button';

export default Button;
