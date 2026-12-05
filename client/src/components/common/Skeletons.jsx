export const ProductCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-gray-100 p-3.5 shadow-card animate-pulse">
    <div className="w-full h-40 bg-gray-100 rounded-xl mb-3" />
    <div className="h-3 bg-gray-100 rounded w-1/3 mb-2" />
    <div className="h-4 bg-gray-200 rounded w-5/6 mb-1.5" />
    <div className="h-3 bg-gray-100 rounded w-1/2 mb-3" />
    <div className="flex items-center justify-between">
      <div className="h-5 bg-gray-200 rounded w-16" />
      <div className="h-8 bg-gray-100 rounded-xl w-20" />
    </div>
  </div>
);

export const CategoryCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse flex flex-col items-center">
    <div className="w-16 h-16 rounded-2xl bg-gray-100 mb-3" />
    <div className="h-3.5 bg-gray-200 rounded w-20" />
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
