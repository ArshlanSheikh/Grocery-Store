import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  MapPin,
  Heart,
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  Zap,
  Package,
  Grid,
  LogOut,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import api from '../../api/axios';
import { openCartDrawer } from '../../store/cartSlice';
import { logoutUser } from '../../store/authSlice';
import { formatPrice, resolveImageUrl } from '../../utils/formatters';
import LocationModal from '../common/LocationModal';
import MobileBottomNav from './MobileBottomNav';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const routeLoc = useLocation();

  const { user } = useSelector((s) => s.auth);
  const { items: cartItems, totals } = useSelector((s) => s.cart);
  const { products: wishlistProducts } = useSelector((s) => s.wishlist);
  const { settings, categories, location } = useSelector((s) => s.store);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const searchWrapperRef = useRef(null);
  const mobileSearchInputRef = useRef(null);
  const desktopSearchInputRef = useRef(null);
  const accountMenuRef = useRef(null);

  const totalCartCount = cartItems.reduce((sum, i) => sum + (Number(i.quantity) >= 1 ? 1 : 1), 0);

  // Debounced live product search (shared across mobile & desktop)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      setShowSearchDropdown(false);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const { data } = await api.get(
          `/products?search=${encodeURIComponent(trimmed)}&limit=6`
        );
        setSearchResults(data.data.products || []);
        setShowSearchDropdown(true);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close dropdowns on outside tap/click or Escape
  useEffect(() => {
    const handleOutside = (e) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setShowSearchDropdown(false);
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
        setShowMegaMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowMegaMenu(false);
    setAccountMenuOpen(false);
    setShowSearchDropdown(false);
  }, [routeLoc.pathname, routeLoc.search]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSearchDropdown(false);
    mobileSearchInputRef.current?.blur();
    desktopSearchInputRef.current?.blur();
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const focusHeaderSearch = () => {
    const target =
      window.innerWidth < 768 ? mobileSearchInputRef.current : desktopSearchInputRef.current;
    if (target) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      target.focus();
      return true;
    }
    return false;
  };

  const SearchDropdown = showSearchDropdown ? (
    <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 max-h-[60dvh] overflow-y-auto">
      {searching ? (
        <div className="p-4 text-xs text-gray-500">Searching groceries...</div>
      ) : searchResults.length === 0 ? (
        <div className="p-4 text-xs text-gray-500">
          No matching products found. Press Enter to browse all.
        </div>
      ) : (
        <div className="divide-y divide-gray-50">
          {searchResults.map((prod) => (
            <Link
              key={prod._id}
              to={`/product/${prod.slug}`}
              onClick={() => setShowSearchDropdown(false)}
              className="flex items-center gap-3 p-3 min-h-[52px] hover:bg-primary-light/40 transition"
            >
              <img
                src={resolveImageUrl(prod.images?.[0])}
                alt={prod.name}
                className="w-10 h-10 rounded-lg object-cover bg-surface shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-ink truncate">{prod.name}</p>
                <p className="text-xs text-gray-400 truncate">{prod.unitLabel}</p>
              </div>
              <span className="text-sm font-extrabold text-primary-dark shrink-0">
                {formatPrice(prod.discountedPrice)}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  ) : null;

  return (
    <>
      <header ref={searchWrapperRef} className="sticky top-0 z-40 bg-white shadow-sm no-print">
        {/* 1. Compact Top Announcement Strip */}
        <div className="bg-primary-dark text-white text-[11px] sm:text-xs py-1.5 px-3 sm:px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 font-medium min-w-0 mx-auto md:mx-0">
              <Zap className="w-3.5 h-3.5 text-lime-300 shrink-0" />
              <span className="truncate">{settings.announcementText}</span>
            </div>
            <div className="hidden md:flex items-center gap-4 text-green-100 shrink-0">
              <Link to="/track-order" className="hover:text-white transition">
                Track Order
              </Link>
              <span>•</span>
              <span>Express Delivery 7 AM – 10:30 PM</span>
            </div>
          </div>
        </div>

        {/* 2. Main Header */}
        <div className="border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-3 xs:px-4 pt-2.5 pb-2 md:py-3">
            {/* Top Row: Mobile Location-First Header + Desktop Full Bar */}
            <div className="flex items-center justify-between gap-2 lg:gap-5">
              {/* Mobile Brand + Prominent Blinkit/Zepto Delivery Location */}
              <div className="flex items-center gap-2 min-w-0 flex-1 md:flex-initial">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden w-10 h-10 -ml-1 rounded-xl text-ink hover:bg-surface flex items-center justify-center shrink-0"
                  aria-label="Open menu"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <Link to="/" className="flex items-center gap-2 shrink-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white font-black text-sm sm:text-lg shadow-sm">
                    LP
                  </div>
                  <div className="hidden md:block leading-tight">
                    <span className="font-extrabold text-lg lg:text-xl text-primary-dark tracking-tight block">
                      {settings.storeName || 'Low Price Store'}
                    </span>
                    <span className="text-[10px] font-semibold text-gray-400 tracking-wide block">
                      FRESH GROCERIES DAILY
                    </span>
                  </div>
                </Link>

                {/* Mobile Prominent Delivery Location Selector */}
                <button
                  type="button"
                  onClick={() => setLocationModalOpen(true)}
                  className="md:hidden flex items-center gap-1.5 min-w-0 flex-1 px-2 py-1 rounded-xl hover:bg-primary-light/60 text-left transition"
                  aria-label="Change delivery location"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 text-[11px] font-extrabold text-primary-dark leading-tight">
                      <Clock className="w-3 h-3 text-primary shrink-0" />
                      <span className="truncate">Delivery in 30–60 mins</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-ink leading-tight mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="truncate">
                        {location.city ? `${location.city} • ${location.pincode}` : location.pincode}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    </div>
                  </div>
                </button>
              </div>

              {/* Desktop/Tablet Location Selector */}
              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-primary-light/70 hover:bg-primary-light border border-primary/15 text-left transition shrink-0 max-w-[200px]"
              >
                <MapPin className="w-4 h-4 text-primary shrink-0" />
                <div className="leading-tight min-w-0">
                  <span className="text-[10px] font-semibold text-gray-500 block">
                    Delivering to
                  </span>
                  <span className="text-xs font-bold text-primary-dark flex items-center gap-1 truncate">
                    <span className="truncate">
                      {location.city ? `${location.city} (${location.pincode})` : location.pincode}
                    </span>
                    <ChevronDown className="w-3 h-3 shrink-0" />
                  </span>
                </div>
              </button>

              {/* Desktop/Tablet Live Search Bar */}
              <div className="flex-1 max-w-xl relative hidden md:block">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={desktopSearchInputRef}
                    type="search"
                    enterKeyHint="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => searchResults.length > 0 && setShowSearchDropdown(true)}
                    placeholder="Search for groceries and daily essentials..."
                    className="w-full pl-10 pr-24 py-2.5 min-h-[44px] rounded-full bg-surface border border-gray-200 text-sm focus:outline-none focus:border-primary focus:bg-white transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-20 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-ink"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-dark transition"
                  >
                    Search
                  </button>
                </form>
                {SearchDropdown}
              </div>

              {/* Right Utility Icons */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Wishlist (Desktop/Tablet) */}
                <Link
                  to="/account?tab=wishlist"
                  className="relative p-2.5 min-w-[42px] min-h-[42px] rounded-xl bg-surface hover:bg-primary-light text-ink hover:text-primary transition hidden sm:flex items-center justify-center"
                  aria-label="Wishlist"
                >
                  <Heart className="w-5 h-5" />
                  {wishlistProducts.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center">
                      {wishlistProducts.length}
                    </span>
                  )}
                </Link>

                {/* Cart Button */}
                <button
                  type="button"
                  onClick={() => dispatch(openCartDrawer())}
                  className="relative flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 min-h-[40px] rounded-xl bg-primary text-white hover:bg-primary-dark transition shadow-sm"
                  aria-label="Open basket"
                >
                  <ShoppingCart className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-extrabold hidden sm:inline">
                    {totals.subtotal > 0 ? formatPrice(totals.subtotal) : 'Cart'}
                  </span>
                  <span className="min-w-[20px] h-5 px-1 rounded-full bg-white text-primary-dark text-[11px] font-extrabold flex items-center justify-center">
                    {totalCartCount}
                  </span>
                </button>

                {/* Account (visible on tablet/desktop; mobile has Account in bottom nav too) */}
                {user ? (
                  <div ref={accountMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setAccountMenuOpen((o) => !o)}
                      className="flex items-center gap-2 px-2 sm:px-2.5 py-1.5 min-h-[40px] rounded-xl bg-surface hover:bg-primary-light transition"
                      aria-label="Account menu"
                    >
                      <div className="w-7 h-7 rounded-full bg-primary-dark text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {user.name?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <span className="hidden lg:block text-xs font-bold text-ink max-w-[90px] truncate">
                        {user.name.split(' ')[0]}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-500 hidden lg:block" />
                    </button>

                    {accountMenuOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                        <div className="px-4 py-2 border-b border-gray-100">
                          <p className="text-xs font-bold text-ink truncate">{user.name}</p>
                          <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                        </div>
                        <Link
                          to="/account"
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface"
                        >
                          <User className="w-4 h-4 text-gray-400" /> My Account
                        </Link>
                        <Link
                          to="/account?tab=orders"
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface"
                        >
                          <Package className="w-4 h-4 text-gray-400" /> My Orders
                        </Link>
                        <Link
                          to="/account?tab=wishlist"
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface"
                        >
                          <Heart className="w-4 h-4 text-gray-400" /> Wishlist
                        </Link>
                        <button
                          type="button"
                          onClick={() => dispatch(logoutUser('customer'))}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 mt-1 border-t border-gray-100"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="hidden sm:flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-gray-200 hover:border-primary text-xs font-bold text-ink hover:text-primary transition"
                  >
                    <User className="w-4 h-4" />
                    <span>Sign In</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Mobile Full-Width Search Row (Blinkit / Zepto style) */}
            <div className="md:hidden pt-2 relative">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={mobileSearchInputRef}
                  type="search"
                  enterKeyHint="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchResults.length > 0 && setShowSearchDropdown(true)}
                  placeholder="Search for groceries and daily essentials"
                  className="w-full pl-10 pr-10 py-2.5 min-h-[44px] rounded-xl bg-surface border border-gray-200 text-sm text-ink placeholder:text-gray-400 focus:outline-none focus:border-primary focus:bg-white transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      mobileSearchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-ink"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </form>
              {SearchDropdown}
            </div>
          </div>
        </div>

        {/* 3. Desktop Navigation + Mega Menu */}
        <nav className="hidden lg:block bg-white border-b border-gray-100 relative">
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-11 text-sm">
            <div className="flex items-center gap-6">
              <div
                className="relative"
                onMouseEnter={() => setShowMegaMenu(true)}
                onMouseLeave={() => setShowMegaMenu(false)}
              >
                <button
                  type="button"
                  onClick={() => setShowMegaMenu((v) => !v)}
                  className="flex items-center gap-1.5 font-bold text-primary-dark hover:text-primary py-2"
                >
                  <Grid className="w-4 h-4" /> All Categories <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {showMegaMenu && (
                  <div className="absolute left-0 top-full w-[680px] bg-white rounded-2xl shadow-2xl border border-gray-100 p-5 grid grid-cols-3 gap-2.5 z-50">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id}
                        to={`/shop?category=${cat.slug}`}
                        className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-primary-light transition"
                      >
                        <img
                          src={resolveImageUrl(cat.image)}
                          alt={cat.name}
                          className="w-8 h-8 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink truncate">{cat.name}</p>
                          <p className="text-[10px] text-gray-400">{cat.productCount || 0} items</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link to="/" className="font-semibold text-ink hover:text-primary transition">
                Home
              </Link>
              <Link to="/shop" className="font-semibold text-ink hover:text-primary transition">
                Shop All
              </Link>
              <Link
                to="/shop?dailyDeal=true"
                className="font-semibold text-accent hover:text-orange-600 transition"
              >
                Daily Deals
              </Link>
              <Link
                to="/shop?category=fruits"
                className="font-semibold text-ink hover:text-primary transition"
              >
                Fresh Fruits
              </Link>
              <Link
                to="/shop?category=vegetables"
                className="font-semibold text-ink hover:text-primary transition"
              >
                Vegetables
              </Link>
              <Link
                to="/shop?bestSeller=true"
                className="font-semibold text-ink hover:text-primary transition"
              >
                Best Sellers
              </Link>
            </div>

            <div className="flex items-center gap-5 text-xs font-semibold text-gray-500">
              <Link to="/track-order" className="hover:text-primary transition">
                Track Order
              </Link>
              <Link
                to="/admin/login"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-primary-dark font-bold hover:underline"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Admin Portal
              </Link>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Slide-out Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 w-[82vw] max-w-[300px] bg-white h-full overflow-y-auto p-4 flex flex-col safe-pb-lg">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-primary text-white font-black text-xs flex items-center justify-center shrink-0">
                  LP
                </div>
                <span className="font-extrabold text-base text-primary-dark truncate">
                  {settings.storeName || 'Low Price Store'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setLocationModalOpen(true);
              }}
              className="mt-3 p-3 rounded-2xl bg-primary-light/70 border border-primary/15 flex items-center gap-2.5 text-left"
            >
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold text-gray-500 uppercase">Delivering to</p>
                <p className="text-xs font-extrabold text-primary-dark truncate">
                  {location.city ? `${location.city} • ${location.pincode}` : location.pincode}
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-primary shrink-0" />
            </button>

            <div className="py-3 space-y-1">
              <Link to="/" className="flex items-center min-h-[44px] px-3 rounded-xl font-bold text-sm text-ink hover:bg-primary-light">
                Home
              </Link>
              <Link to="/shop" className="flex items-center min-h-[44px] px-3 rounded-xl font-bold text-sm text-ink hover:bg-primary-light">
                Shop Groceries
              </Link>
              <Link to="/shop?dailyDeal=true" className="flex items-center min-h-[44px] px-3 rounded-xl font-bold text-sm text-accent hover:bg-orange-50">
                Daily Deals
              </Link>
              <Link to="/account?tab=wishlist" className="flex items-center min-h-[44px] px-3 rounded-xl font-bold text-sm text-ink hover:bg-primary-light">
                Wishlist ({wishlistProducts.length})
              </Link>
              <Link to="/track-order" className="flex items-center min-h-[44px] px-3 rounded-xl font-bold text-sm text-ink hover:bg-primary-light">
                Track Order
              </Link>
              <Link
                to="/admin/login"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 min-h-[44px] px-3 rounded-xl font-bold text-sm text-primary-dark bg-primary-light"
              >
                <ShieldCheck className="w-4 h-4" /> Admin Portal
              </Link>
            </div>

            <div className="pt-3 border-t border-gray-100">
              <p className="text-[11px] font-bold text-gray-400 uppercase mb-2 px-3">Categories</p>
              <div className="space-y-0.5">
                {categories.map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/shop?category=${cat.slug}`}
                    className="flex items-center gap-2.5 min-h-[42px] px-3 py-1.5 rounded-xl text-sm text-gray-700 hover:bg-surface"
                  >
                    <img
                      src={resolveImageUrl(cat.image)}
                      alt=""
                      className="w-7 h-7 rounded-lg object-cover shrink-0"
                    />
                    <span className="truncate">{cat.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Mobile Bottom Navigation (5 items) */}
      <MobileBottomNav onSearchTap={focusHeaderSearch} />

      <LocationModal open={locationModalOpen} onClose={() => setLocationModalOpen(false)} />
    </>
  );
};

export default Navbar;
