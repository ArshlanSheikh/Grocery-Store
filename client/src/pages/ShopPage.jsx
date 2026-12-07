import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { SlidersHorizontal, X, Search, RotateCcw } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/common/ProductCard';
import QuickViewModal from '../components/common/QuickViewModal';
import EmptyState from '../components/common/EmptyState';
import ResponsiveModal from '../components/common/ResponsiveModal';
import { ProductCardSkeleton } from '../components/common/Skeletons';
import { resolveImageUrl } from '../utils/formatters';

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useSelector((s) => s.store);
  const searchInputRef = useRef(null);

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

  const showCategoryShowcase = searchParams.get('browse') === 'categories';
  const shouldFocusSearch = searchParams.get('focus') === 'search';

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setSelectedCategory(searchParams.get('category') || '');
    setSelectedBrand(searchParams.get('brand') || '');
    setSort(searchParams.get('sort') || 'newest');
    setPage(Number(searchParams.get('page') || 1));
  }, [searchParams]);

  useEffect(() => {
    if (shouldFocusSearch) {
      setTimeout(() => searchInputRef.current?.focus(), 80);
    }
  }, [shouldFocusSearch]);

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

  const activeFilters = [
    selectedCategory && {
      key: 'category',
      label: categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory,
      clear: () => {
        setSelectedCategory('');
        setPage(1);
      },
    },
    selectedBrand && {
      key: 'brand',
      label: `Brand: ${selectedBrand}`,
      clear: () => {
        setSelectedBrand('');
        setPage(1);
      },
    },
    (minPrice || maxPrice) && {
      key: 'price',
      label: `₹${minPrice || 0} – ${maxPrice ? `₹${maxPrice}` : 'Any'}`,
      clear: () => {
        setMinPrice('');
        setMaxPrice('');
        setPage(1);
      },
    },
    minDiscount && {
      key: 'discount',
      label: `${minDiscount}%+ OFF`,
      clear: () => {
        setMinDiscount('');
        setPage(1);
      },
    },
    inStock && {
      key: 'stock',
      label: 'In Stock Only',
      clear: () => {
        setInStock(false);
        setPage(1);
      },
    },
    search && {
      key: 'search',
      label: `"${search}"`,
      clear: () => {
        setSearch('');
        setPage(1);
      },
    },
  ].filter(Boolean);

  const FilterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-base text-ink">Filters</h3>
        <button
          type="button"
          onClick={clearFilters}
          className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1 min-h-[36px]"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Category Filter */}
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
          Category
        </h4>
        <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              setPage(1);
            }}
            className={`w-full text-left px-3 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition ${
              !selectedCategory ? 'bg-primary text-white' : 'text-gray-600 hover:bg-surface'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat._id}
              onClick={() => {
                setSelectedCategory(cat.slug);
                setPage(1);
              }}
              className={`w-full text-left px-3 py-2 min-h-[38px] rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition ${
                selectedCategory === cat.slug
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-surface'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className="text-[10px] opacity-75 shrink-0">{cat.productCount || 0}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Brand Filter */}
      <div>
        <label
          htmlFor="filter-brand"
          className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block"
        >
          Brand
        </label>
        <select
          id="filter-brand"
          value={selectedBrand}
          onChange={(e) => {
            setSelectedBrand(e.target.value);
            setPage(1);
          }}
          className="input-field py-2 text-xs font-semibold"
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
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
          Price Range (₹)
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            inputMode="numeric"
            min="0"
            placeholder="Min ₹"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            className="input-field py-2 text-xs"
          />
          <input
            type="number"
            inputMode="numeric"
            min="0"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            className="input-field py-2 text-xs"
          />
        </div>
      </div>

      {/* Discount Filter */}
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
          Minimum Discount
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {['', '10', '15', '20', '30'].map((d) => (
            <button
              type="button"
              key={d || 'any'}
              onClick={() => {
                setMinDiscount(d);
                setPage(1);
              }}
              className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-semibold border transition ${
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
      <label className="flex items-center gap-2.5 cursor-pointer min-h-[40px]">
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
    <div className="app-container py-4 sm:py-8 space-y-4 sm:space-y-6">
      {/* Visual Category Browser when arriving from Bottom Nav "Categories" */}
      {showCategoryShowcase && categories.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-100 p-3.5 sm:p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm sm:text-base font-extrabold text-ink">Browse Categories</h2>
            <span className="text-[11px] font-semibold text-gray-400">
              {categories.length} aisles
            </span>
          </div>
          <div className="grid grid-cols-4 xs:grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-x-2 gap-y-3">
            {categories.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  type="button"
                  key={cat._id}
                  onClick={() => {
                    setSelectedCategory(active ? '' : cat.slug);
                    setPage(1);
                  }}
                  className="text-center flex flex-col items-center transition min-w-0 group"
                >
                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden mb-1.5 transition ${
                      active
                        ? 'ring-2 ring-primary ring-offset-2'
                        : 'ring-1 ring-black/5 group-hover:ring-primary/40'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(cat.image)}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span
                    className={`text-[11px] font-semibold line-clamp-2 leading-tight ${
                      active ? 'text-primary-dark font-bold' : 'text-ink'
                    }`}
                  >
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Quick Horizontal Category Pills (Zepto / Blinkit fast switching) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-3 xs:-mx-4 px-3 xs:px-4 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('');
            setPage(1);
          }}
          className={`shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
            !selectedCategory
              ? 'bg-primary text-white border-primary shadow-sm'
              : 'bg-white text-ink border-gray-200 hover:border-primary'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            type="button"
            key={cat._id}
            onClick={() => {
              setSelectedCategory(cat.slug);
              setPage(1);
            }}
            className={`shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition flex items-center gap-1.5 ${
              selectedCategory === cat.slug
                ? 'bg-primary text-white border-primary shadow-sm'
                : 'bg-white text-ink border-gray-200 hover:border-primary'
            }`}
          >
            <img
              src={resolveImageUrl(cat.image)}
              alt=""
              className="w-4 h-4 rounded-full object-cover shrink-0"
            />
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Top Title + Search + Sort + Mobile Filter Trigger */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="section-heading truncate">
            {selectedCategory
              ? categories.find((c) => c.slug === selectedCategory)?.name || 'Groceries'
              : 'All Groceries'}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Showing {products.length} of {meta.total} fresh products
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[160px] sm:w-56 sm:flex-initial">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search in results..."
              className="w-full min-h-[42px] pl-9 pr-8 py-2 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-primary"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
                aria-label="Clear filter keyword"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-ink"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm font-semibold focus:outline-none focus:border-primary"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popularity">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount">Highest Discount</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden min-h-[42px] px-3.5 py-2 rounded-xl bg-primary-light text-primary-dark border border-primary/20 font-bold text-xs inline-flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeFilters.length > 0 && (
              <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-extrabold flex items-center justify-center">
                {activeFilters.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Applied Filter Chips */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeFilters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={f.clear}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-full bg-primary-light text-primary-dark text-xs font-bold border border-primary/20 hover:bg-primary/15 transition"
            >
              <span>{f.label}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-bold text-gray-500 hover:text-primary px-2 py-1"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-gray-100 p-5 shadow-card sticky top-28">
          {FilterPanel}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 xs:gap-3 sm:gap-5">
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
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 xs:gap-3 sm:gap-5">
                {products.map((prod) => (
                  <ProductCard
                    key={prod._id}
                    product={prod}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {/* Responsive Pagination */}
              {meta.pages > 1 && (
                <div className="mt-7 flex items-center justify-center gap-2 flex-wrap">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold disabled:opacity-40 hover:border-primary"
                  >
                    Previous
                  </button>

                  <span className="sm:hidden text-xs font-bold text-gray-600 px-3">
                    Page {page} of {meta.pages}
                  </span>

                  <div className="hidden sm:flex items-center gap-1.5 flex-wrap">
                    {Array.from({ length: meta.pages }).map((_, idx) => (
                      <button
                        type="button"
                        key={idx + 1}
                        onClick={() => setPage(idx + 1)}
                        className={`w-10 h-10 rounded-xl text-xs font-bold transition ${
                          page === idx + 1
                            ? 'bg-primary text-white'
                            : 'bg-white border border-gray-200 text-ink hover:border-primary'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={page >= meta.pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold disabled:opacity-40 hover:border-primary"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      <ResponsiveModal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Groceries"
        subtitle={`${meta.total} products available`}
        footer={
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                clearFilters();
                setMobileFiltersOpen(false);
              }}
              className="btn-secondary"
            >
              Reset All
            </button>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="btn-primary"
            >
              Show {meta.total} Items
            </button>
          </div>
        }
      >
        {FilterPanel}
      </ResponsiveModal>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};

export default ShopPage;
