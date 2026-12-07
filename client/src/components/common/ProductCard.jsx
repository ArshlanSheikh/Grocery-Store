import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, Plus, Minus, Eye, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { addToCart, updateCartItemQuantity } from '../../store/cartSlice';
import { toggleWishlistItem } from '../../store/wishlistSlice';
import { resolveImageUrl, splitPriceParts } from '../../utils/formatters';

const ProductCard = ({ product, onQuickView }) => {
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);

  const cartItems = useSelector((s) => s.cart.items);
  const wishlistProducts = useSelector((s) => s.wishlist.products);

  const cartItem = cartItems.find(
    (item) =>
      (item.product?._id || item.product) === product._id &&
      (item.selectedUnitLabel || product.unitLabel) === product.unitLabel
  );

  const isWishlisted = wishlistProducts.some((p) => (p._id || p) === product._id);
  const isOutOfStock = product.stock <= 0;
  const step = product.isLooseItem ? 0.5 : 1;

  const { whole, dec } = splitPriceParts(product.discountedPrice);

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || busy) return;
    setBusy(true);
    try {
      await dispatch(
        addToCart({ product, quantity: 1, selectedUnitLabel: product.unitLabel })
      ).unwrap();
      toast.success(`Added ${product.name} to cart`);
    } catch (err) {
      toast.error(err || 'Could not add item');
    } finally {
      setBusy(false);
    }
  };

  const handleStep = async (e, delta) => {
    e.preventDefault();
    e.stopPropagation();
    if (!cartItem || busy) return;
    setBusy(true);
    try {
      const nextQty = Number((cartItem.quantity + delta).toFixed(2));
      await dispatch(
        updateCartItemQuantity({ itemId: cartItem._id, quantity: nextQty })
      ).unwrap();
    } catch (err) {
      toast.error(err || 'Could not update quantity');
    } finally {
      setBusy(false);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await dispatch(toggleWishlistItem(product._id)).unwrap();
      toast.success(res.action === 'added' ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch (err) {
      toast.error(err);
    }
  };

  return (
    <article className="group bg-white rounded-2xl border border-gray-100 p-2.5 xs:p-3 sm:p-3.5 shadow-card hover:shadow-elevated hover:border-primary/25 transition-all duration-200 flex flex-col h-full relative min-w-0">
      {/* Image Frame with non-overlapping corner badges */}
      <div className="relative bg-surface rounded-xl overflow-hidden aspect-[4/3] mb-2.5 shrink-0">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={resolveImageUrl(product.images?.[0])}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
              isOutOfStock ? 'opacity-55 grayscale-[30%]' : ''
            }`}
          />
        </Link>

        {/* Discount Badge (pinned top-left inside frame) */}
        {product.discountPercent > 0 && (
          <span className="pointer-events-none absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-accent text-white shadow-sm leading-tight">
            {product.discountPercent}% OFF
          </span>
        )}

        {/* Quick Actions (top-right, touch friendly without blocking image) */}
        <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label={`Quick view ${product.name}`}
              className="hidden sm:flex w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm text-gray-600 hover:bg-primary-light hover:text-primary items-center justify-center opacity-0 group-hover:opacity-100 shadow-sm transition"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition ${
              isWishlisted
                ? 'bg-red-50 text-red-500'
                : 'bg-white/90 backdrop-blur-sm text-gray-500 hover:text-red-500'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-red-500' : ''}`} />
          </button>
        </div>

        {/* Out of stock overlay pill */}
        {isOutOfStock && (
          <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-center">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-900/80 text-white">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between gap-1.5 text-[10px] xs:text-[11px] text-gray-400 font-medium mb-1">
          <span className="truncate min-w-0">{product.brand}</span>
          <span className="flex items-center gap-0.5 text-amber-500 font-semibold shrink-0">
            <Star className="w-3 h-3 fill-amber-400" />
            {product.ratingsAverage?.toFixed(1) || '4.5'}
          </span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="text-xs xs:text-[13px] sm:text-sm font-bold text-ink line-clamp-2 hover:text-primary transition leading-snug min-h-[2.35rem] mb-1.5"
        >
          {product.name}
        </Link>

        <div className="flex items-center justify-between gap-1 mb-2.5 min-w-0">
          <span className="inline-block px-2 py-0.5 rounded-md bg-surface text-[11px] font-semibold text-gray-600 truncate max-w-full">
            {product.unitLabel}
          </span>
          {!isOutOfStock && product.stock <= product.lowStockThreshold && (
            <span className="text-[10px] font-bold text-amber-700 shrink-0">
              {product.stock} left
            </span>
          )}
        </div>

        {/* Bottom Price + Tactile Add / Stepper */}
        <div className="mt-auto pt-1 space-y-2">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-base sm:text-lg font-extrabold text-ink tracking-tight leading-none">
              ₹{whole}
              {dec !== '00' && <sup className="text-[10px] font-bold">.{dec}</sup>}
            </span>
            {product.regularPrice > product.discountedPrice && (
              <span className="text-[11px] text-gray-400 line-through leading-none">
                ₹{product.regularPrice}
              </span>
            )}
          </div>

          {cartItem ? (
            <div className="flex items-center justify-between bg-primary text-white rounded-xl p-0.5 shadow-sm min-h-[40px]">
              <button
                type="button"
                disabled={busy}
                onClick={(e) => handleStep(e, -step)}
                className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 active:bg-white/30 flex items-center justify-center transition"
                aria-label={`Decrease quantity of ${product.name}`}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xs sm:text-sm font-extrabold px-1.5 tabular-nums">
                {cartItem.quantity}
              </span>
              <button
                type="button"
                disabled={busy || cartItem.quantity + step > product.stock}
                onClick={(e) => handleStep(e, step)}
                className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 active:bg-white/30 disabled:opacity-40 flex items-center justify-center transition"
                aria-label={`Increase quantity of ${product.name}`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isOutOfStock || busy}
              onClick={handleAdd}
              className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-primary-light text-primary-dark font-extrabold text-xs sm:text-sm hover:bg-primary hover:text-white active:scale-[0.98] disabled:bg-gray-100 disabled:text-gray-400 transition flex items-center justify-center gap-1 border border-primary/20"
            >
              {!isOutOfStock && <Plus className="w-3.5 h-3.5 stroke-[2.75]" />}
              {isOutOfStock ? 'Unavailable' : 'ADD'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
