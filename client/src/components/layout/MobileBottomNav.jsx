import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Home, LayoutGrid, Search, ShoppingCart, User } from 'lucide-react';
import { openCartDrawer } from '../../store/cartSlice';

const MobileBottomNav = ({ onSearchTap }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { user } = useSelector((s) => s.auth);
  const { items: cartItems, isDrawerOpen } = useSelector((s) => s.cart);

  const totalCartCount = cartItems.reduce((sum, i) => sum + (Number(i.quantity) >= 1 ? 1 : 1), 0);
  const params = new URLSearchParams(search);
  const isSearchFocus = pathname === '/shop' && params.get('focus') === 'search';
  const isCategoriesView =
    pathname === '/shop' && !isSearchFocus;

  const isHome = pathname === '/';
  const isCart = isDrawerOpen || pathname === '/cart';
  const isAccount = ['/account', '/login', '/register', '/forgot-password'].some((p) =>
    pathname.startsWith(p)
  );

  const handleSearchClick = () => {
    if (onSearchTap && onSearchTap()) {
      return;
    }
    navigate('/shop?focus=search');
  };

  const navItemClass = (active) =>
    `flex flex-col items-center justify-center min-h-[48px] py-1 px-1 rounded-xl transition relative select-none ${
      active ? 'text-primary-dark font-extrabold' : 'text-gray-500 font-semibold hover:text-primary'
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200/90 safe-pb shadow-[0_-4px_20px_rgba(15,23,42,0.06)] no-print"
    >
      <div className="grid grid-cols-5 items-center max-w-lg mx-auto px-1 pt-1">
        <Link to="/" className={navItemClass(isHome)}>
          {isHome && (
            <span className="absolute top-0 w-7 h-0.5 rounded-full bg-primary" aria-hidden="true" />
          )}
          <Home className={`w-5 h-5 mb-0.5 ${isHome ? 'text-primary' : ''}`} />
          <span className="text-[11px] leading-tight truncate max-w-full">Home</span>
        </Link>

        <Link to="/shop?browse=categories" className={navItemClass(isCategoriesView)}>
          {isCategoriesView && (
            <span className="absolute top-0 w-7 h-0.5 rounded-full bg-primary" aria-hidden="true" />
          )}
          <LayoutGrid className={`w-5 h-5 mb-0.5 ${isCategoriesView ? 'text-primary' : ''}`} />
          <span className="text-[11px] leading-tight truncate max-w-full">Categories</span>
        </Link>

        <button
          type="button"
          onClick={handleSearchClick}
          className={navItemClass(isSearchFocus)}
        >
          {isSearchFocus && (
            <span className="absolute top-0 w-7 h-0.5 rounded-full bg-primary" aria-hidden="true" />
          )}
          <Search className={`w-5 h-5 mb-0.5 ${isSearchFocus ? 'text-primary' : ''}`} />
          <span className="text-[11px] leading-tight truncate max-w-full">Search</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch(openCartDrawer())}
          className={navItemClass(isCart)}
          aria-label={`Cart (${totalCartCount} items)`}
        >
          {isCart && (
            <span className="absolute top-0 w-7 h-0.5 rounded-full bg-primary" aria-hidden="true" />
          )}
          <div className="relative">
            <ShoppingCart className={`w-5 h-5 mb-0.5 ${isCart ? 'text-primary' : ''}`} />
            {totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white">
                {totalCartCount > 99 ? '99+' : totalCartCount}
              </span>
            )}
          </div>
          <span className="text-[11px] leading-tight truncate max-w-full">Cart</span>
        </button>

        <Link to={user ? '/account' : '/login'} className={navItemClass(isAccount)}>
          {isAccount && (
            <span className="absolute top-0 w-7 h-0.5 rounded-full bg-primary" aria-hidden="true" />
          )}
          <User className={`w-5 h-5 mb-0.5 ${isAccount ? 'text-primary' : ''}`} />
          <span className="text-[11px] leading-tight truncate max-w-full">
            {user ? 'Account' : 'Login'}
          </span>
        </Link>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
