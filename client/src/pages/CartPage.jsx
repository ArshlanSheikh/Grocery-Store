import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Plus,
  Minus,
  Trash2,
  Tag,
  ArrowRight,
  ShoppingBag,
  X,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import {
  updateCartItemQuantity,
  removeCartItem,
  applyCartCoupon,
  removeCartCoupon,
} from '../store/cartSlice';
import EmptyState from '../components/common/EmptyState';
import { formatPrice, resolveImageUrl } from '../utils/formatters';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, couponCode, totals } = useSelector((s) => s.cart);

  const [couponInput, setCouponInput] = useState(couponCode || '');
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    document.title = 'Shopping Cart | Low Price Store';
    api
      .get('/coupons/public')
      .then((res) => setAvailableCoupons(res.data.data || []))
      .catch(() => {});
  }, []);

  const handleQty = async (item, delta) => {
    const step = item.product?.isLooseItem ? 0.5 : 1;
    const nextQty = Number((item.quantity + delta * step).toFixed(2));
    try {
      await dispatch(updateCartItemQuantity({ itemId: item._id, quantity: nextQty })).unwrap();
    } catch (err) {
      toast.error(err);
    }
  };

  const handleApplyCoupon = async (codeToApply) => {
    const clean = (codeToApply || couponInput).trim();
    if (!clean) return;
    setApplying(true);
    try {
      await dispatch(applyCartCoupon(clean)).unwrap();
      setCouponInput(clean.toUpperCase());
      toast.success(`Coupon ${clean.toUpperCase()} applied!`);
    } catch (err) {
      toast.error(err);
    } finally {
      setApplying(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          icon={ShoppingBag}
          title="Your Shopping Cart is Empty"
          description="Browse our fresh grocery categories and add fruits, vegetables, staples, or snacks to get started."
          actionLabel="Start Shopping"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <>
      <div className="app-container py-5 sm:py-8 pb-24 lg:pb-10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="min-w-0">
            <h1 className="section-heading">Shopping Cart ({items.length})</h1>
            <p className="text-xs sm:text-sm text-gray-500">
              Review quantities and apply promo codes before checkout
            </p>
          </div>
          <Link to="/shop" className="text-xs sm:text-sm font-bold text-primary hover:underline py-1">
            Continue Shopping
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-card divide-y divide-gray-100">
            {items.map((item) => {
              const product = item.product || {};
              return (
                <div
                  key={item._id}
                  className="p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
                >
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1 min-w-0">
                    <img
                      src={resolveImageUrl(product.images?.[0])}
                      alt={product.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl object-cover bg-surface shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-primary uppercase truncate">
                        {product.brand}
                      </p>
                      <Link
                        to={`/product/${product.slug}`}
                        className="text-sm sm:text-base font-bold text-ink hover:text-primary line-clamp-2 leading-snug"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Pack: {item.selectedUnitLabel || product.unitLabel}
                      </p>
                      <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                        <span className="text-sm font-extrabold text-ink">
                          {formatPrice(product.discountedPrice)}
                        </span>
                        {product.regularPrice > product.discountedPrice && (
                          <span className="text-xs text-gray-400 line-through">
                            {formatPrice(product.regularPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-1 sm:pt-0">
                    <div className="inline-flex items-center border border-gray-200 rounded-xl bg-surface">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${product.name}`}
                        onClick={() => handleQty(item, -1)}
                        className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-primary"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-2.5 text-sm font-extrabold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${product.name}`}
                        onClick={() => handleQty(item, 1)}
                        className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-primary"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 ml-auto sm:ml-0">
                      <div className="text-right min-w-[68px]">
                        <p className="text-sm sm:text-base font-extrabold text-ink">
                          {formatPrice((product.discountedPrice || 0) * item.quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${product.name}`}
                        onClick={() => dispatch(removeCartItem(item._id))}
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary & Coupon */}
          <div className="lg:col-span-4 space-y-4 sm:space-y-5">
            {/* Coupon Card */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 p-4 sm:p-5 shadow-card">
              <h3 className="text-sm font-extrabold text-ink flex items-center gap-2 mb-3">
                <Tag className="w-4 h-4 text-primary" /> Apply Promo Coupon
              </h3>

              {couponCode ? (
                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-primary-light border border-primary/20 text-primary-dark text-xs font-bold">
                  <span className="flex items-center gap-1.5 min-w-0 truncate">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {couponCode} applied (-{formatPrice(totals.couponDiscount)})
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label="Remove coupon"
                    onClick={() => {
                      dispatch(removeCartCoupon());
                      setCouponInput('');
                    }}
                    className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-lg shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleApplyCoupon();
                  }}
                  className="flex flex-col xs:flex-row gap-2"
                >
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter code (WELCOME20)"
                    className="input-field flex-1 text-xs font-bold uppercase"
                  />
                  <button
                    type="submit"
                    disabled={applying}
                    className="btn-primary bg-primary-dark hover:bg-primary text-xs shrink-0"
                  >
                    {applying ? '...' : 'Apply'}
                  </button>
                </form>
              )}

              {availableCoupons.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  <p className="text-[11px] font-bold text-gray-400 uppercase">Available Offers</p>
                  {availableCoupons.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => handleApplyCoupon(c.code)}
                      className="w-full text-left p-2.5 min-h-[44px] rounded-xl bg-surface hover:bg-primary-light/60 border border-dashed border-gray-200 hover:border-primary transition"
                    >
                      <span className="text-xs font-extrabold text-primary-dark">{c.code}</span>
                      <p className="text-[11px] text-gray-500">{c.description}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Summary Card */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 p-4 sm:p-6 shadow-card space-y-3">
              <h3 className="text-base font-extrabold text-ink pb-2 border-b border-gray-100">
                Bill Summary
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Item Total (MRP)</span>
                  <span>{formatPrice(totals.mrpTotal)}</span>
                </div>
                {totals.productDiscount > 0 && (
                  <div className="flex justify-between text-primary font-semibold">
                    <span>Product Savings</span>
                    <span>-{formatPrice(totals.productDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-ink">{formatPrice(totals.subtotal)}</span>
                </div>
                {totals.couponDiscount > 0 && (
                  <div className="flex justify-between text-primary font-semibold">
                    <span>Coupon ({couponCode})</span>
                    <span>-{formatPrice(totals.couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Charges</span>
                  <span className="font-semibold text-primary">
                    {totals.deliveryCharge === 0 ? 'FREE' : formatPrice(totals.deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST / Tax ({totals.taxRate}%)</span>
                  <span>{formatPrice(totals.taxAmount)}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                <span className="text-base font-extrabold text-ink">Grand Total</span>
                <span className="text-xl sm:text-2xl font-extrabold text-primary-dark">
                  {formatPrice(totals.grandTotal)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="btn-primary w-full rounded-2xl mt-2"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Checkout Bar */}
      <div className="lg:hidden fixed sticky-above-nav inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 px-3 xs:px-4 py-2.5 shadow-sheet no-print">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-gray-500">Grand Total</p>
            <p className="text-base font-extrabold text-primary-dark leading-tight">
              {formatPrice(totals.grandTotal)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="btn-primary px-5 shrink-0"
          >
            Checkout <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );
};

export default CartPage;
