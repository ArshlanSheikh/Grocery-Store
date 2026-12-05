import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { SlidersHorizontal, X, Search, RotateCcw } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/common/ProductCard';
import QuickViewModal from '../components/common/QuickViewModal';
import EmptyState from '../components/common/EmptyState';
import { ProductCardSkeleton } from '../components/common/Skeletons';

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useSelector((s) => s.store);

  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [inStock, setInStock] = useState(searchParams.get('inStock') === 'true');
  const [minDiscount, setMinDiscount] = useState(searchParams.get('minDiscount') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  // Sync URL query params into state when navigating via top nav links
  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setSelectedCategory(searchParams.get('category') || '');
    setSelectedBrand(searchParams.get('brand') || '');
    setSort(searchParams.get('sort') || 'newest');
    setPage(Number(searchParams.get('page') || 1));
  }, [searchParams]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (selectedCategory) params.set('category', selectedCategory);
      if (selectedBrand) params.set('brand', selectedBrand);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (inStock) params.set('inStock', 'true');
      if (minDiscount) params.set('minDiscount', minDiscount);
      if (searchParams.get('dailyDeal') === 'true') params.set('dailyDeal', 'true');
      if (searchParams.get('bestSeller') === 'true') params.set('bestSeller', 'true');
      if (searchParams.get('featured') === 'true') params.set('featured', 'true');
      params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '12');

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.data.products || []);
      setBrands(data.data.brands || []);
      setMeta(data.meta || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      console.error('Shop fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [
    search,
    selectedCategory,
    selectedBrand,
    minPrice,
    maxPrice,
    inStock,
    minDiscount,
    sort,
    page,
    searchParams,
  ]);

  useEffect(() => {
    document.title = 'Shop Groceries | Low Price Store';
    fetchProducts();
  }, [fetchProducts]);

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedBrand('');
    setMinPrice('');
    setMaxPrice('');
    setInStock(false);
    setMinDiscount('');
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-base text-ink">Filters</h3>
        <button
          onClick={clearFilters}
          className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Category Filter */}
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">
          Category
        </h4>
        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
          <button
            onClick={() => {
              setSelectedCategory('');
              setPage(1);
            }}
            className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              !selectedCategory
                ? 'bg-primary text-white'
                : 'text-gray-600 hover:bg-surface'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => {
                setSelectedCategory(cat.slug);
                setPage(1);
              }}
              className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                selectedCategory === cat.slug
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-surface'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className="text-[10px] opacity-75">{cat.productCount || 0}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Brand Filter */}
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">
          Brand
        </h4>
        <select
          value={selectedBrand}
          onChange={(e) => {
            setSelectedBrand(e.target.value);
            setPage(1);
          }}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold bg-white focus:outline-none focus:border-primary"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">
          Price Range (₹)
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min ₹"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-primary"
          />
          <input
            type="number"
            min="0"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Discount Filter */}
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">
          Minimum Discount
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {['', '10', '15', '20', '30'].map((d) => (
            <button
              key={d || 'any'}
              onClick={() => {
                setMinDiscount(d);
                setPage(1);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                minDiscount === d
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-primary'
              }`}
            >
              {d ? `${d}%+` : 'Any'}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <label className="flex items-center gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => {
            setInStock(e.target.checked);
            setPage(1);
          }}
          className="w-4 h-4 rounded accent-primary"
        />
        <span className="text-xs font-semibold text-ink">In Stock Items Only</span>
      </label>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            {selectedCategory
              ? categories.find((c) => c.slug === selectedCategory)?.name || 'Groceries'
              : 'All Groceries'}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Showing {products.length} of {meta.total} fresh products
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by keyword..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm font-semibold focus:outline-none focus:border-primary"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popularity">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount">Highest Discount</option>
          </select>

          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden px-3.5 py-2 rounded-xl bg-primary-light text-primary-dark font-bold text-xs inline-flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-gray-100 p-5 shadow-card sticky top-28">
          {FilterPanel}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
              {Array.from({ length: 9 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching groceries found"
              description="Try clearing a filter or searching for another product name."
              actionLabel="Reset All Filters"
              onAction={clearFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
                {products.map((prod) => (
                  <ProductCard
                    key={prod._id}
                    product={prod}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {/* Pagination */}
              {meta.pages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold disabled:opacity-40 hover:border-primary"
                  >
                    Previous
                  </button>
                  {Array.from({ length: meta.pages }).map((_, idx) => (
                    <button
                      key={idx + 1}
                      onClick={() => setPage(idx + 1)}
                      className={`w-9 h-9 rounded-xl text-xs font-bold transition ${
                        page === idx + 1
                          ? 'bg-primary text-white'
                          : 'bg-white border border-gray-200 text-ink hover:border-primary'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                  <button
                    disabled={page >= meta.pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold disabled:opacity-40 hover:border-primary"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 w-80 max-w-full bg-white h-full overflow-y-auto p-5">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-lg bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};

export default ShopPage;
