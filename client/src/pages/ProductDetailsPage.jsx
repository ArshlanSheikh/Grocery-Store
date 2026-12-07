import { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Plus,
  Minus,
  Heart,
  ShoppingCart,
  Zap,
  CheckCircle2,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { addToCart, openCartDrawer } from '../store/cartSlice';
import { toggleWishlistItem } from '../store/wishlistSlice';
import ProductCard from '../components/common/ProductCard';
import { formatPrice, resolveImageUrl, formatDate } from '../utils/formatters';

const ProductDetailsPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((s) => s.auth);
  const { products: wishlistProducts } = useSelector((s) => s.wishlist);

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedPack, setSelectedPack] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const touchStartX = useRef(null);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${slug}`);
        const prod = data.data.product;
        setProduct(prod);
        setRelatedProducts(data.data.relatedProducts || []);
        setActiveImageIdx(0);
        setQuantity(1);
        document.title = `${prod.name} | Low Price Store`;

        const defaultPack = prod.packOptions?.length
          ? prod.packOptions[0]
          : {
              label: prod.unitLabel,
              regularPrice: prod.regularPrice,
              discountedPrice: prod.discountedPrice,
            };
        setSelectedPack(defaultPack);

        const revRes = await api.get(`/reviews/product/${prod._id}`);
        setReviews(revRes.data.data || []);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="app-container py-6 sm:py-10 animate-pulse grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
        <div className="aspect-square max-h-96 w-full bg-gray-200 rounded-3xl" />
        <div className="space-y-4">
          <div className="h-5 bg-gray-200 rounded w-1/3" />
          <div className="h-8 bg-gray-200 rounded w-3/4" />
          <div className="h-24 bg-gray-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2">Product not found</h2>
        <Link to="/shop" className="text-primary font-bold hover:underline">
          Back to shop
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [''];
  const packOptions = product.packOptions?.length
    ? product.packOptions
    : [
        {
          label: product.unitLabel,
          regularPrice: product.regularPrice,
          discountedPrice: product.discountedPrice,
        },
      ];
  const currentPack = selectedPack || packOptions[0];
  const discountPct =
    currentPack.regularPrice > currentPack.discountedPrice
      ? Math.round(
          ((currentPack.regularPrice - currentPack.discountedPrice) / currentPack.regularPrice) *
            100
        )
      : 0;
  const step = product.isLooseItem ? 0.5 : 1;
  const isWishlisted = wishlistProducts.some((p) => (p._id || p) === product._id);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || images.length <= 1) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      setActiveImageIdx((i) =>
        diff > 0 ? (i + 1) % images.length : (i - 1 + images.length) % images.length
      );
    }
    touchStartX.current = null;
  };

  const handleAddToCart = async (goCheckout = false) => {
    try {
      await dispatch(
        addToCart({
          product,
          quantity,
          selectedUnitLabel: currentPack.label,
        })
      ).unwrap();
      if (goCheckout) {
        navigate('/checkout');
      } else {
        toast.success('Added to basket!');
        dispatch(openCartDrawer());
      }
    } catch (err) {
      toast.error(err);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to submit a review.');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/reviews/product/${product._id}`, reviewForm);
      setReviews((prev) => {
        const filtered = prev.filter((r) => r.user?._id !== user._id);
        return [data.data, ...filtered];
      });
      toast.success('Thank you for your review!');
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <>
      <div className="app-container py-4 sm:py-8 space-y-8 sm:space-y-12 pb-24 lg:pb-10">
        {/* Breadcrumbs */}
        <nav className="text-xs text-gray-500 flex items-center gap-1.5 flex-wrap">
          <Link to="/" className="hover:text-primary py-1">
            Home
          </Link>
          <span>/</span>
          {product.category && (
            <>
              <Link to={`/shop?category=${product.category.slug}`} className="hover:text-primary py-1">
                {product.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-ink font-semibold truncate max-w-[220px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        {/* Main Product Section */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-card p-3.5 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          {/* Swipeable Image Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative bg-surface rounded-2xl sm:rounded-3xl overflow-hidden aspect-[4/3] sm:aspect-square flex items-center justify-center border border-gray-100 touch-pan-y"
            >
              {discountPct > 0 && (
                <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-accent text-white text-xs font-extrabold shadow-sm">
                  {discountPct}% OFF
                </span>
              )}
              <img
                src={resolveImageUrl(images[activeImageIdx])}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveImageIdx((i) => (i - 1 + images.length) % images.length)
                    }
                    className="absolute left-2.5 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center text-ink hover:bg-primary hover:text-white transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => setActiveImageIdx((i) => (i + 1) % images.length)}
                    className="absolute right-2.5 w-10 h-10 rounded-full bg-primary text-white shadow flex items-center justify-center hover:bg-primary-dark transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Mobile Dot Indicators */}
                  <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`View image ${idx + 1}`}
                        onClick={() => setActiveImageIdx(idx)}
                        className={`h-2 rounded-full transition-all ${
                          idx === activeImageIdx ? 'w-5 bg-primary' : 'w-2 bg-white/80'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl overflow-hidden border-2 transition shrink-0 ${
                      idx === activeImageIdx ? 'border-primary' : 'border-gray-100 opacity-70'
                    }`}
                  >
                    <img src={resolveImageUrl(img)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Column */}
          <div className="lg:col-span-6 flex flex-col min-w-0">
            <p className="text-xs font-bold text-primary uppercase tracking-wider mb-1">
              {product.brand}
            </p>
            <h1
              className="font-extrabold text-ink mb-2 leading-tight"
              style={{ fontSize: 'clamp(1.25rem, 3vw, 1.875rem)' }}
            >
              {product.name}
            </h1>

            <div className="flex items-center gap-2.5 text-xs text-gray-500 mb-3.5 flex-wrap">
              <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
                <Star className="w-4 h-4 fill-amber-400" />
                {product.ratingsAverage?.toFixed(1) || '4.5'}
              </span>
              <span>({product.ratingsCount || reviews.length} Ratings)</span>
              <span>•</span>
              <span>SKU: {product.sku}</span>
              <span>•</span>
              <span className={`font-bold ${product.stock > 0 ? 'text-primary' : 'text-red-600'}`}>
                {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
              </span>
            </div>

            <div className="flex items-baseline gap-2.5 mb-4 flex-wrap">
              <span className="text-2xl sm:text-3xl font-extrabold text-primary-dark">
                {formatPrice(currentPack.discountedPrice)}
              </span>
              {currentPack.regularPrice > currentPack.discountedPrice && (
                <span className="text-base sm:text-lg text-gray-400 line-through">
                  {formatPrice(currentPack.regularPrice)}
                </span>
              )}
              {discountPct > 0 && (
                <span className="text-xs font-bold text-primary bg-primary-light px-2.5 py-1 rounded-full">
                  Save {formatPrice(currentPack.regularPrice - currentPack.discountedPrice)}
                </span>
              )}
            </div>

            <p className="text-sm text-gray-600 leading-relaxed mb-5">{product.description}</p>

            {/* Weight / Pack Selector */}
            <div className="mb-5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">
                Weight / Pack Size
              </label>
              <div className="flex flex-wrap gap-2">
                {packOptions.map((pack) => (
                  <button
                    key={pack.label}
                    type="button"
                    onClick={() => setSelectedPack(pack)}
                    className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-bold border transition ${
                      currentPack.label === pack.label
                        ? 'bg-primary-dark text-white border-primary-dark shadow-sm'
                        : 'bg-surface text-ink border-gray-200 hover:border-primary'
                    }`}
                  >
                    {pack.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + Wishlist */}
            <div className="mb-5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">
                Quantity {product.isLooseItem && '(Fractional qty supported)'}
              </label>
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-gray-200 rounded-xl bg-surface">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() =>
                      setQuantity((q) => Math.max(step, Number((q - step).toFixed(2))))
                    }
                    className="w-11 h-11 flex items-center justify-center text-gray-600 hover:text-primary"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-extrabold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock, Number((q + step).toFixed(2))))
                    }
                    className="w-11 h-11 flex items-center justify-center text-gray-600 hover:text-primary"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await dispatch(toggleWishlistItem(product._id)).unwrap();
                      toast.success(
                        res.action === 'added' ? 'Saved to wishlist' : 'Removed from wishlist'
                      );
                    } catch (err) {
                      toast.error(err);
                    }
                  }}
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center transition ${
                    isWishlisted
                      ? 'border-red-200 bg-red-50 text-red-500'
                      : 'border-gray-200 hover:border-red-300 text-gray-500'
                  }`}
                  aria-label="Toggle wishlist"
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-red-500' : ''}`} />
                </button>
              </div>
            </div>

            {/* Action Buttons (Inline for sm+/desktop; sticky bar handles mobile below) */}
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 mb-5">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleAddToCart(false)}
                className="btn-primary rounded-full bg-primary-dark hover:bg-primary shadow-sm"
              >
                <ShoppingCart className="w-4 h-4" />
                {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleAddToCart(true)}
                className="min-h-[44px] py-2.5 px-5 rounded-full bg-amber-300 hover:bg-amber-400 text-ink font-extrabold text-sm disabled:opacity-50 transition flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" />
                Buy Now
              </button>
            </div>

            {/* Trust Checklist */}
            <div className="space-y-2 text-xs text-gray-600 pt-4 border-t border-gray-100">
              <p className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-primary shrink-0" /> Same-Day Express Delivery Available
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" /> Safe &amp; Hygienic Farm-Fresh Handling
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary shrink-0" /> Easy Replacement &amp; Refund Guarantee
              </p>
            </div>
          </div>
        </div>

        {/* Specifications & Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <div className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 p-4 sm:p-6 shadow-card h-fit">
            <h2 className="text-base sm:text-lg font-extrabold text-ink mb-3 sm:mb-4">
              Product Specifications
            </h2>
            <dl className="divide-y divide-gray-100 text-xs sm:text-sm">
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-gray-500 shrink-0">Brand</dt>
                <dd className="font-semibold text-ink text-right break-words min-w-0">
                  {product.brand}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-gray-500 shrink-0">Category</dt>
                <dd className="font-semibold text-ink text-right break-words min-w-0">
                  {product.category?.name}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-gray-500 shrink-0">Pack Unit</dt>
                <dd className="font-semibold text-ink text-right break-words min-w-0">
                  {product.unitLabel}
                </dd>
              </div>
              {(product.specifications || []).map((spec, idx) => (
                <div key={idx} className="py-2.5 flex justify-between gap-3">
                  <dt className="text-gray-500 shrink-0">{spec.label}</dt>
                  <dd className="font-semibold text-ink text-right break-words min-w-0">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 p-4 sm:p-6 shadow-card space-y-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-extrabold text-ink">
                Customer Reviews ({reviews.length})
              </h2>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-extrabold">
                <Star className="w-3.5 h-3.5 fill-amber-400" /> {product.ratingsAverage?.toFixed(1)} / 5
              </span>
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="bg-surface rounded-2xl p-4 space-y-3 border border-gray-100"
            >
              <h3 className="text-xs font-bold uppercase text-gray-500">Write a Review</h3>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                    className="w-9 h-9 flex items-center justify-center rounded-lg"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewForm.rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="Review title (optional)"
                value={reviewForm.title}
                onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                className="input-field"
              />
              <textarea
                rows="2"
                required
                placeholder="Share your experience with quality and freshness..."
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                className="input-field min-h-[76px]"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="btn-primary text-xs px-5"
              >
                {submittingReview ? 'Submitting...' : 'Post Review'}
              </button>
            </form>

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-gray-400">
                  No reviews yet. Be the first to review this item!
                </p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="border-b border-gray-100 pb-4 last:border-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-ink">
                          {rev.user?.name || 'Customer'}
                        </span>
                        {rev.isVerifiedPurchase && (
                          <span className="text-[10px] font-bold bg-primary-light text-primary-dark px-2 py-0.5 rounded-full">
                            Verified Buyer
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-400">{formatDate(rev.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-400 mb-1.5">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    {rev.title && <p className="text-xs font-bold text-ink mb-0.5">{rev.title}</p>}
                    <p className="text-sm text-gray-600">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section>
            <h2 className="section-heading mb-4">Related Products</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 xs:gap-3 sm:gap-5">
              {relatedProducts.slice(0, 4).map((prod) => (
                <ProductCard key={prod._id} product={prod} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Bottom Purchase Bar */}
      <div className="lg:hidden fixed sticky-above-nav inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 px-3 xs:px-4 py-2.5 shadow-sheet no-print">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-base font-extrabold text-primary-dark leading-tight">
              {formatPrice(currentPack.discountedPrice * quantity)}
            </p>
            <p className="text-[11px] text-gray-500 truncate">
              {quantity} × {currentPack.label}
            </p>
          </div>
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => handleAddToCart(false)}
            className="btn-primary px-5 shrink-0"
          >
            <ShoppingCart className="w-4 h-4" />
            {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </>
  );
};

export default ProductDetailsPage;
