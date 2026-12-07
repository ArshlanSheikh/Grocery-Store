export const ProductCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-gray-100 p-2.5 xs:p-3 sm:p-3.5 shadow-card animate-pulse">
    <div className="w-full aspect-[4/3] bg-gray-100 rounded-xl mb-2.5" />
    <div className="h-2.5 bg-gray-100 rounded w-1/3 mb-1.5" />
    <div className="h-4 bg-gray-200 rounded w-5/6 mb-1" />
    <div className="h-3 bg-gray-100 rounded w-1/2 mb-3" />
    <div className="h-5 bg-gray-200 rounded w-16 mb-2" />
    <div className="h-10 bg-gray-100 rounded-xl w-full" />
  </div>
);

export const CategoryCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-gray-100 p-2.5 animate-pulse flex flex-col items-center">
    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gray-100 mb-2" />
    <div className="h-3 bg-gray-200 rounded w-16" />
  </div>
);

export const TableRowSkeleton = ({ cols = 5 }) => (
  <tr className="animate-pulse border-b border-gray-100">
    {Array.from({ length: cols }).map((_, idx) => (
      <td key={idx} className="py-3.5 px-4">
        <div className="h-4 bg-gray-100 rounded w-3/4" />
      </td>
    ))}
  </tr>
);
