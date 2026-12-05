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
    <div className="group bg-white rounded-2xl border border-gray-100 p-3 sm:p-4 shadow-card hover:shadow-elevated hover:border-primary/25 transition-all duration-200 flex flex-col justify-between relative">
      {/* Top Badges & Quick Actions */}
      <div className="flex items-center justify-between gap-2 mb-2 min-h-[24px]">
        <div className="flex items-center gap-1.5 flex-wrap">
          {product.discountPercent > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-accent text-white">
              {product.discountPercent}% OFF
            </span>
          )}
          {isOutOfStock ? (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-600">
              Out of Stock
            </span>
          ) : product.stock <= product.lowStockThreshold ? (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700">
              Only {product.stock} left
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1">
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label="Quick view"
              className="w-7 h-7 rounded-full bg-gray-50 text-gray-500 hover:bg-primary-light hover:text-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label="Toggle wishlist"
            className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
              isWishlisted
                ? 'bg-red-50 text-red-500'
                : 'bg-gray-50 text-gray-400 hover:text-red-500'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-red-500' : ''}`} />
          </button>
        </div>
      </div>

      {/* Product Image */}
      <Link
        to={`/product/${product.slug}`}
        className="block bg-surface rounded-xl overflow-hidden aspect-[4/3] mb-3 relative"
      >
        <img
          src={resolveImageUrl(product.images?.[0])}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      {/* Product Info */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between text-[11px] text-gray-400 font-medium mb-1">
          <span className="truncate">{product.brand}</span>
          <span className="flex items-center gap-0.5 text-amber-500 font-semibold shrink-0">
            <Star className="w-3 h-3 fill-amber-400" />
            {product.ratingsAverage?.toFixed(1) || '4.5'}
          </span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="text-sm font-bold text-ink line-clamp-2 hover:text-primary transition leading-snug mb-1"
        >
          {product.name}
        </Link>

        <p className="text-xs text-gray-500 mb-3">{product.unitLabel}</p>

        {/* Price + Action */}
        <div className="mt-auto pt-1">
          <div className="flex items-baseline gap-2 mb-2.5">
            <span className="text-lg font-extrabold text-ink tracking-tight">
              ₹{whole}
              {dec !== '00' && <sup className="text-xs font-bold">.{dec}</sup>}
            </span>
            {product.regularPrice > product.discountedPrice && (
              <span className="text-xs text-gray-400 line-through">
                ₹{product.regularPrice}
              </span>
            )}
          </div>

          {cartItem ? (
            <div className="flex items-center justify-between bg-primary text-white rounded-xl p-1 shadow-sm">
              <button
                type="button"
                disabled={busy}
                onClick={(e) => handleStep(e, -step)}
                className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold px-2">{cartItem.quantity}</span>
              <button
                type="button"
                disabled={busy || cartItem.quantity + step > product.stock}
                onClick={(e) => handleStep(e, step)}
                className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-40 flex items-center justify-center transition"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isOutOfStock || busy}
              onClick={handleAdd}
              className="w-full py-2 px-3 rounded-xl bg-primary-light text-primary-dark font-bold text-sm hover:bg-primary hover:text-white disabled:bg-gray-100 disabled:text-gray-400 transition flex items-center justify-center gap-1.5 border border-primary/15"
            >
              <Plus className="w-4 h-4" />
              {isOutOfStock ? 'Unavailable' : 'Add'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
