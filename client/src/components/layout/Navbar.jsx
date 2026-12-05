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
  LayoutDashboard,
  Package,
  Home,
  Grid,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import api from '../../api/axios';
import { openCartDrawer } from '../../store/cartSlice';
import { logoutUser } from '../../store/authSlice';
import { formatPrice, resolveImageUrl } from '../../utils/formatters';
import LocationModal from '../common/LocationModal';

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

  const searchRef = useRef(null);
  const totalCartCount = cartItems.reduce((sum, i) => sum + (Number(i.quantity) >= 1 ? 1 : 1), 0);

  // Debounced live product search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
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
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowMegaMenu(false);
    setAccountMenuOpen(false);
  }, [routeLoc.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSearchDropdown(false);
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-sm">
        {/* 1. Top Announcement Bar */}
        <div className="bg-primary-dark text-white text-xs py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-medium truncate mx-auto md:mx-0">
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
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3 lg:gap-6">
            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-ink hover:bg-surface"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white font-black text-lg shadow-sm">
                LP
              </div>
              <div className="leading-tight">
                <span className="font-extrabold text-lg sm:text-xl text-primary-dark tracking-tight block">
                  {settings.storeName || 'Low Price Store'}
                </span>
                <span className="hidden sm:block text-[10px] font-semibold text-gray-400 tracking-wide">
                  FRESH GROCERIES DAILY
                </span>
              </div>
            </Link>

            {/* Location Selector (Desktop/Tablet) */}
            <button
              onClick={() => setLocationModalOpen(true)}
              className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-primary-light/70 hover:bg-primary-light border border-primary/15 text-left transition shrink-0"
            >
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              <div className="leading-tight">
                <span className="text-[10px] font-semibold text-gray-500 block">Delivering to</span>
                <span className="text-xs font-bold text-primary-dark flex items-center gap-1">
                  {location.pincode} <ChevronDown className="w-3 h-3" />
                </span>
              </div>
            </button>

            {/* Search Bar */}
            <div ref={searchRef} className="flex-1 max-w-xl relative hidden sm:block">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchResults.length > 0 && setShowSearchDropdown(true)}
                  placeholder="Search fresh fruits, basmati rice, amul milk, dal..."
                  className="w-full pl-10 pr-20 py-2.5 rounded-full bg-surface border border-gray-200 text-sm focus:outline-none focus:border-primary focus:bg-white transition"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-dark transition"
                >
                  Search
                </button>
              </form>

              {showSearchDropdown && (
                <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                  {searching ? (
                    <div className="p-4 text-xs text-gray-500">Searching groceries...</div>
                  ) : searchResults.length === 0 ? (
                    <div className="p-4 text-xs text-gray-500">No matching products found.</div>
                  ) : (
                    <div className="divide-y divide-gray-50">
                      {searchResults.map((prod) => (
                        <Link
                          key={prod._id}
                          to={`/product/${prod.slug}`}
                          onClick={() => setShowSearchDropdown(false)}
                          className="flex items-center gap-3 p-3 hover:bg-primary-light/40 transition"
                        >
                          <img
                            src={resolveImageUrl(prod.images?.[0])}
                            alt={prod.name}
                            className="w-10 h-10 rounded-lg object-cover bg-surface"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-ink truncate">{prod.name}</p>
                            <p className="text-xs text-gray-400">{prod.unitLabel}</p>
                          </div>
                          <span className="text-sm font-extrabold text-primary-dark">
                            {formatPrice(prod.discountedPrice)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Utility Icons */}
            <div className="flex items-center gap-2 ml-auto shrink-0">
              {/* Mobile Location Button */}
              <button
                onClick={() => setLocationModalOpen(true)}
                className="md:hidden p-2 rounded-xl bg-primary-light text-primary-dark"
                aria-label="Delivery location"
              >
                <MapPin className="w-5 h-5" />
              </button>

              {/* Wishlist */}
              <Link
                to="/account?tab=wishlist"
                className="relative p-2.5 rounded-xl bg-surface hover:bg-primary-light text-ink hover:text-primary transition hidden sm:flex"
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
                onClick={() => dispatch(openCartDrawer())}
                className="relative flex items-center gap-2 px-3 py-2 rounded-xl bg-primary text-white hover:bg-primary-dark transition shadow-sm"
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="text-xs font-extrabold hidden sm:inline">
                  {totals.subtotal > 0 ? formatPrice(totals.subtotal) : 'Cart'}
                </span>
                <span className="w-5 h-5 rounded-full bg-white text-primary-dark text-[11px] font-extrabold flex items-center justify-center">
                  {totalCartCount}
                </span>
              </button>

              {/* Account */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setAccountMenuOpen((o) => !o)}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-surface hover:bg-primary-light transition"
                  >
                    <div className="w-7 h-7 rounded-full bg-primary-dark text-white text-xs font-bold flex items-center justify-center">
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
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-ink hover:bg-surface"
                      >
                        <User className="w-4 h-4 text-gray-400" /> My Account
                      </Link>
                      <Link
                        to="/account?tab=orders"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-ink hover:bg-surface"
                      >
                        <Package className="w-4 h-4 text-gray-400" /> My Orders
                      </Link>
                      <Link
                        to="/account?tab=wishlist"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-ink hover:bg-surface"
                      >
                        <Heart className="w-4 h-4 text-gray-400" /> Wishlist
                      </Link>
                      <button
                        onClick={() => dispatch(logoutUser('customer'))}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 mt-1 border-t border-gray-100"
                      >
                        <LogOut className="w-4 h-4" /> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 hover:border-primary text-xs font-bold text-ink hover:text-primary transition"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="sm:hidden px-4 pb-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search groceries, fruits, milk..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-surface border border-gray-200 text-sm focus:outline-none focus:border-primary"
              />
            </form>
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
                          className="w-8 h-8 rounded-lg object-cover"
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
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 w-72 bg-white h-full overflow-y-auto p-5 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <span className="font-extrabold text-lg text-primary-dark">Low Price Store</span>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg bg-surface">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-4 space-y-1">
              <Link to="/" className="block px-3 py-2.5 rounded-xl font-bold text-ink hover:bg-primary-light">
                Home
              </Link>
              <Link to="/shop" className="block px-3 py-2.5 rounded-xl font-bold text-ink hover:bg-primary-light">
                Shop Groceries
              </Link>
              <Link to="/shop?dailyDeal=true" className="block px-3 py-2.5 rounded-xl font-bold text-accent hover:bg-orange-50">
                Daily Deals
              </Link>
              <Link to="/track-order" className="block px-3 py-2.5 rounded-xl font-bold text-ink hover:bg-primary-light">
                Track Order
              </Link>
              <Link
                to="/admin/login"
                target="_blank"
                rel="noreferrer"
                className="block px-3 py-2.5 rounded-xl font-bold text-primary-dark bg-primary-light"
              >
                Admin Portal
              </Link>
            </div>
            <div className="pt-3 border-t border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase mb-2 px-3">Categories</p>
              <div className="space-y-1">
                {categories.map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/shop?category=${cat.slug}`}
                    className="block px-3 py-2 rounded-xl text-sm text-gray-700 hover:bg-surface"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-around shadow-lg">
        <Link to="/" className="flex flex-col items-center text-[11px] font-semibold text-gray-600 hover:text-primary">
          <Home className="w-5 h-5 mb-0.5" />
          Home
        </Link>
        <Link to="/shop" className="flex flex-col items-center text-[11px] font-semibold text-gray-600 hover:text-primary">
          <Grid className="w-5 h-5 mb-0.5" />
          Shop
        </Link>
        <button
          onClick={() => dispatch(openCartDrawer())}
          className="relative flex flex-col items-center text-[11px] font-semibold text-primary-dark"
        >
          <ShoppingCart className="w-5 h-5 mb-0.5" />
          Basket ({totalCartCount})
        </button>
        <Link
          to={user ? '/account' : '/login'}
          className="flex flex-col items-center text-[11px] font-semibold text-gray-600 hover:text-primary"
        >
          <User className="w-5 h-5 mb-0.5" />
          {user ? 'Account' : 'Login'}
        </Link>
      </nav>

      <LocationModal open={locationModalOpen} onClose={() => setLocationModalOpen(false)} />
    </>
  );
};

export default Navbar;
