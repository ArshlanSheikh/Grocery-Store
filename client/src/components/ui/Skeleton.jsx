export const SkeletonBox = ({ className = '' }) => (
  <div className={`bg-surface-subtle rounded-xl animate-pulse ${className}`} aria-hidden="true" />
);

export const ProductCardSkeleton = () => (
  <div
    className="bg-white rounded-2xl border border-line p-2.5 xs:p-3 sm:p-3.5 animate-pulse"
    aria-hidden="true"
  >
    <div className="w-full aspect-[4/3] bg-surface-subtle rounded-xl mb-2.5" />
    <div className="h-2.5 bg-surface-subtle rounded w-1/3 mb-1.5" />
    <div className="h-4 bg-line/80 rounded w-5/6 mb-1" />
    <div className="h-3 bg-surface-subtle rounded w-1/2 mb-3" />
    <div className="h-5 bg-line/80 rounded w-16 mb-2" />
    <div className="h-10 bg-surface-subtle rounded-xl w-full" />
  </div>
);

export const CategoryTileSkeleton = () => (
  <div className="p-1 animate-pulse flex flex-col items-center" aria-hidden="true">
    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-surface-subtle mb-2" />
    <div className="h-3 bg-line/80 rounded w-14" />
  </div>
);

export const CategoryCardSkeleton = CategoryTileSkeleton;

export const TableRowSkeleton = ({ cols = 5 }) => (
  <tr className="animate-pulse border-b border-line" aria-hidden="true">
    {Array.from({ length: cols }).map((_, idx) => (
      <td key={idx} className="py-3.5 px-4">
        <div className="h-4 bg-surface-subtle rounded w-3/4" />
      </td>
    ))}
  </tr>
);

export const OrderCardSkeleton = () => (
  <div
    className="rounded-2xl border border-line p-4 bg-white animate-pulse space-y-3"
    aria-hidden="true"
  >
    <div className="flex justify-between gap-2">
      <div className="h-4 bg-line/80 rounded w-28" />
      <div className="h-5 bg-surface-subtle rounded-full w-20" />
    </div>
    <div className="flex justify-between gap-2">
      <div className="h-3 bg-surface-subtle rounded w-36" />
      <div className="h-8 bg-surface-subtle rounded-xl w-24" />
    </div>
  </div>
);

export const ProductDetailSkeleton = () => (
  <div
    className="app-container py-6 sm:py-8 animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10"
    aria-hidden="true"
  >
    <div className="lg:col-span-6 space-y-3">
      <div className="aspect-[4/3] sm:aspect-square w-full bg-surface-subtle rounded-2xl" />
      <div className="flex gap-2.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-surface-subtle" />
        ))}
      </div>
    </div>
    <div className="lg:col-span-6 space-y-4">
      <div className="h-3 bg-surface-subtle rounded w-24" />
      <div className="h-7 bg-line/80 rounded w-3/4" />
      <div className="h-4 bg-surface-subtle rounded w-1/2" />
      <div className="h-8 bg-line/80 rounded w-32" />
      <div className="h-20 bg-surface-subtle rounded-xl" />
      <div className="flex gap-2">
        <div className="h-10 bg-surface-subtle rounded-full w-20" />
        <div className="h-10 bg-surface-subtle rounded-full w-20" />
      </div>
      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="h-11 bg-line/80 rounded-xl" />
        <div className="h-11 bg-surface-subtle rounded-xl" />
      </div>
    </div>
  </div>
);

export const PageSkeleton = () => (
  <div className="app-container py-6 sm:py-8 space-y-6 animate-pulse" aria-hidden="true">
    <div className="h-44 sm:h-64 w-full bg-surface-subtle rounded-2xl" />
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  </div>
);
