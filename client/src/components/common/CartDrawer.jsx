import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  closeCartDrawer,
  updateCartItemQuantity,
  removeCartItem,
} from '../../store/cartSlice';
import { formatPrice, resolveImageUrl } from '../../utils/formatters';

const CartDrawer = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, totals, isDrawerOpen } = useSelector((s) => s.cart);

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') dispatch(closeCartDrawer());
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isDrawerOpen, dispatch]);

  if (!isDrawerOpen) return null;

  const threshold = totals.freeDeliveryThreshold || 499;
  const remainingForFree = Math.max(0, threshold - (totals.subtotal || 0));
  const progressPct = Math.min(100, Math.round(((totals.subtotal || 0) / threshold) * 100));

  const handleQty = async (item, delta) => {
    const step = item.product?.isLooseItem ? 0.5 : 1;
    const nextQty = Number((item.quantity + delta * step).toFixed(2));
    try {
      await dispatch(updateCartItemQuantity({ itemId: item._id, quantity: nextQty })).unwrap();
    } catch (err) {
      toast.error(err);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Your grocery basket"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={() => dispatch(closeCartDrawer())}
      />
      <aside className="relative z-10 w-full sm:max-w-md bg-white h-[90dvh] sm:h-full rounded-t-3xl sm:rounded-none flex flex-col shadow-2xl overflow-hidden">
        {/* Top Green Header */}
        <div className="bg-primary-dark text-white px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 shrink-0" />
              <span className="truncate">Your Basket ({items.length})</span>
            </h3>
            <p className="text-xs text-green-100 mt-0.5 truncate">
              {remainingForFree === 0
                ? 'You unlocked FREE delivery on this order!'
                : `Add ${formatPrice(remainingForFree)} more for FREE delivery`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(closeCartDrawer())}
            aria-label="Close basket"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        <div className="px-4 sm:px-5 py-2.5 bg-primary-light border-b border-green-100 shrink-0">
          <div className="flex items-center justify-between text-xs font-semibold text-primary-dark mb-1.5">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 shrink-0" /> Delivery Progress
            </span>
            <span>{progressPct}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-green-200 overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-3.5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4">
              <div className="w-16 h-16 rounded-2xl bg-primary-light text-primary flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-ink mb-1">Your grocery basket is empty</h4>
              <p className="text-xs text-gray-500 max-w-xs mb-5">
                Start adding farm-fresh produce, dairy, grains, and daily essentials!
              </p>
              <Link
                to="/shop"
                onClick={() => dispatch(closeCartDrawer())}
                className="btn-primary px-6"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const product = item.product || {};
              return (
                <div
                  key={item._id}
                  className="flex gap-3 pb-3.5 border-b border-gray-100 items-center"
                >
                  <img
                    src={resolveImageUrl(product.images?.[0])}
                    alt={product.name}
                    className="w-16 h-16 rounded-xl object-cover bg-surface shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={() => dispatch(closeCartDrawer())}
                      className="text-sm font-bold text-ink hover:text-primary line-clamp-1"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-gray-500 mb-2 truncate">
                      {item.selectedUnitLabel || product.unitLabel}
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center border border-gray-200 rounded-xl bg-surface">
                        <button
                          type="button"
                          onClick={() => handleQty(item, -1)}
                          aria-label={`Decrease ${product.name}`}
                          className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-primary"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-extrabold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQty(item, 1)}
                          aria-label={`Increase ${product.name}`}
                          className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-primary"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => dispatch(removeCartItem(item._id))}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-ink">
                      {formatPrice((product.discountedPrice || 0) * item.quantity)}
                    </p>
                    {product.regularPrice > product.discountedPrice && (
                      <p className="text-[11px] text-gray-400 line-through">
                        {formatPrice(product.regularPrice * item.quantity)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 px-4 sm:px-5 pt-4 safe-pb-lg bg-surface space-y-3 shrink-0">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-ink">{formatPrice(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Charge</span>
                <span className="font-semibold text-primary">
                  {totals.deliveryCharge === 0 ? 'FREE' : formatPrice(totals.deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Estimated Tax ({totals.taxRate}%)</span>
                <span className="font-semibold text-ink">{formatPrice(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-ink pt-2 border-t border-gray-200">
                <span>Total</span>
                <span>{formatPrice(totals.grandTotal)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/cart"
                onClick={() => dispatch(closeCartDrawer())}
                className="btn-secondary"
              >
                View Cart
              </Link>
              <button
                type="button"
                onClick={() => {
                  dispatch(closeCartDrawer());
                  navigate('/checkout');
                }}
                className="btn-primary bg-primary-dark hover:bg-primary"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
