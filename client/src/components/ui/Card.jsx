const PADDINGS = {
  none: '',
  sm: 'p-3 sm:p-4',
  md: 'p-4 sm:p-6',
  lg: 'p-5 sm:p-8',
};

const Card = ({
  children,
  padding = 'md',
  interactive = false,
  className = '',
  as: Component = 'div',
  ...props
}) => (
  <Component
    className={`bg-white rounded-2xl border border-line ${
      interactive ? 'hover:border-primary/40 hover:shadow-card transition' : ''
    } ${PADDINGS[padding] ?? PADDINGS.md} ${className}`}
    {...props}
  >
    {children}
  </Component>
);

export default Card;
