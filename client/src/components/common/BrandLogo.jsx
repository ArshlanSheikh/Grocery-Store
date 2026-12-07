/**
 * Custom retail brand identity for Low Price Store:
 * a clean geometric grocery basket mark paired with balanced retail typography.
 */
const BrandLogo = ({
  variant = 'light',
  size = 'md',
  storeName = 'Low Price Store',
  subtitle = '',
  showTagline = false,
  className = '',
}) => {
  const isDark = variant === 'dark';

  const sizeConfig = {
    sm: { icon: 'w-7 h-7', title: 'text-sm xs:text-base', sub: 'text-[9px]', gap: 'gap-2' },
    md: { icon: 'w-8 h-8 sm:w-9 sm:h-9', title: 'text-base sm:text-lg', sub: 'text-[10px]', gap: 'gap-2.5' },
    lg: { icon: 'w-10 h-10', title: 'text-xl', sub: 'text-[11px]', gap: 'gap-3' },
  }[size] || { icon: 'w-8 h-8', title: 'text-base sm:text-lg', sub: 'text-[10px]', gap: 'gap-2.5' };

  // Split "Low Price Store" cleanly when using default store name for stronger retail hierarchy
  const trimmedName = (storeName || 'Low Price Store').trim();
  const isDefaultName = trimmedName.toLowerCase() === 'low price store';

  return (
    <span className={`inline-flex items-center ${sizeConfig.gap} select-none min-w-0 ${className}`}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`${sizeConfig.icon} shrink-0`}
      >
        {/* Basket handle */}
        <path
          d="M11.5 13.5V10.5C11.5 7.46 13.96 5 17 5H19C22.04 5 24.5 7.46 24.5 10.5V13.5"
          stroke={isDark ? '#BEF264' : '#166534'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Clean grocery tote/basket body */}
        <path
          d="M5.5 13.5H30.5L28.1 28.1C27.83 29.77 26.39 31 24.7 31H11.3C9.61 31 8.17 29.77 7.9 28.1L5.5 13.5Z"
          fill={isDark ? '#FFFFFF' : '#16A34A'}
        />
        {/* Top rim */}
        <rect
          x="3.5"
          y="12"
          width="29"
          height="3.2"
          rx="1.6"
          fill={isDark ? '#BEF264' : '#166534'}
        />
        {/* Subtle freshness leaf / value accent */}
        <path
          d="M13.2 22.8C13.2 19.6 15.8 17.5 19.8 17.5C21.2 17.5 22.3 17.8 22.8 18.1C22.6 21.8 20.1 24.5 16.4 24.5C15.1 24.5 14 24.1 13.2 22.8Z"
          fill={isDark ? '#166534' : '#FFFFFF'}
        />
        <path
          d="M14.2 25.5C15.8 22.7 17.9 20.9 20.6 19.7"
          stroke={isDark ? '#16A34A' : '#166534'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      <span className="leading-tight min-w-0">
        <span className={`block font-extrabold tracking-tight truncate ${sizeConfig.title}`}>
          {isDefaultName ? (
            <>
              <span className={isDark ? 'text-white' : 'text-ink'}>LowPrice</span>
              <span className={isDark ? 'text-lime-300' : 'text-primary'}> Store</span>
            </>
          ) : (
            <span className={isDark ? 'text-white' : 'text-ink'}>{trimmedName}</span>
          )}
        </span>

        {(subtitle || showTagline) && (
          <span
            className={`block font-semibold uppercase tracking-wider truncate ${sizeConfig.sub} ${
              isDark ? 'text-green-200' : 'text-gray-400'
            }`}
          >
            {subtitle || 'Fresh Daily Groceries'}
          </span>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
