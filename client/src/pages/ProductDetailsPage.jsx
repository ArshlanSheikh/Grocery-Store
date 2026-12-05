import { useEffect, useState } from 'react';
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
      <div className="max-w-7xl mx-auto px-4 py-10 animate-pulse grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="h-96 bg-gray-200 rounded-3xl" />
        <div className="space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4" />
          <div className="h-10 bg-gray-200 rounded w-3/4" />
          <div className="h-24 bg-gray-200 rounded" />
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
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-10 space-y-12">
      {/* Breadcrumbs */}
      <nav className="text-xs text-gray-500 flex items-center gap-2 flex-wrap">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        {product.category && (
          <>
            <Link to={`/shop?category=${product.category.slug}`} className="hover:text-primary">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-ink font-semibold truncate">{product.name}</span>
      </nav>

      {/* Main Product Section (inspired by UI Ref 2) */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-card p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative bg-surface rounded-3xl overflow-hidden aspect-square flex items-center justify-center border border-gray-100">
            {discountPct > 0 && (
              <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-accent text-white text-xs font-extrabold">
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
                  onClick={() =>
                    setActiveImageIdx((i) => (i - 1 + images.length) % images.length)
                  }
                  className="absolute left-3 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center text-ink hover:bg-primary hover:text-white transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setActiveImageIdx((i) => (i + 1) % images.length)}
                  className="absolute right-3 w-10 h-10 rounded-full bg-primary text-white shadow flex items-center justify-center hover:bg-primary-dark transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition shrink-0 ${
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
        <div className="lg:col-span-6 flex flex-col">
          <p className="text-xs font-bold text-primary uppercase tracking-wider mb-1">
            {product.brand}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink mb-2">{product.name}</h1>

          <div className="flex items-center gap-3 text-xs text-gray-500 mb-4 flex-wrap">
            <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
              <Star className="w-4 h-4 fill-amber-400" />
              {product.ratingsAverage?.toFixed(1)}
            </span>
            <span>({product.ratingsCount || reviews.length} Ratings)</span>
            <span>•</span>
            <span>SKU: {product.sku}</span>
            <span>•</span>
            <span
              className={`font-bold ${
                product.stock > 0 ? 'text-primary' : 'text-red-600'
              }`}
            >
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </span>
          </div>

          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-3xl font-extrabold text-primary-dark">
              {formatPrice(currentPack.discountedPrice)}
            </span>
            {currentPack.regularPrice > currentPack.discountedPrice && (
              <span className="text-lg text-gray-400 line-through">
                {formatPrice(currentPack.regularPrice)}
              </span>
            )}
            {discountPct > 0 && (
              <span className="text-xs font-bold text-primary bg-primary-light px-2.5 py-1 rounded-full">
                You save {formatPrice(currentPack.regularPrice - currentPack.discountedPrice)}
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
                  className={`px-4 py-2 rounded-full text-xs font-bold border transition ${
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
          <div className="mb-6">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">
              Quantity {product.isLooseItem && '(Fractional qty supported)'}
            </label>
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-gray-200 rounded-xl bg-surface">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(step, Number((q - step).toFixed(2))))}
                  className="p-3 text-gray-600 hover:text-primary"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-extrabold">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, Number((q + step).toFixed(2))))
                  }
                  className="p-3 text-gray-600 hover:text-primary"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await dispatch(toggleWishlistItem(product._id)).unwrap();
                    toast.success(res.action === 'added' ? 'Saved to wishlist' : 'Removed from wishlist');
                  } catch (err) {
                    toast.error(err);
                  }
                }}
                className={`p-3 rounded-xl border transition ${
                  isWishlisted
                    ? 'border-red-200 bg-red-50 text-red-500'
                    : 'border-gray-200 hover:border-red-300 text-gray-500'
                }`}
                aria-label="Wishlist"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-red-500' : ''}`} />
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => handleAddToCart(false)}
              className="py-3.5 px-6 rounded-full bg-primary-dark hover:bg-primary text-white font-bold text-sm disabled:bg-gray-200 transition flex items-center justify-center gap-2 shadow-sm"
            >
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </button>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => handleAddToCart(true)}
              className="py-3.5 px-6 rounded-full bg-amber-300 hover:bg-amber-400 text-ink font-extrabold text-sm disabled:bg-gray-200 transition flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4" />
              Buy Now
            </button>
          </div>

          {/* Trust Checklist */}
          <div className="space-y-2 text-xs text-gray-600 pt-4 border-t border-gray-100">
            <p className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-primary" /> Same-Day Express Delivery Available
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary" /> Safe &amp; Hygienic Farm-Fresh Handling
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary" /> Easy Replacement &amp; Refund Guarantee
            </p>
          </div>
        </div>
      </div>

      {/* Specifications & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Specifications */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-100 p-6 shadow-card h-fit">
          <h2 className="text-lg font-extrabold text-ink mb-4">Product Specifications</h2>
          <dl className="divide-y divide-gray-100 text-sm">
            <div className="py-2.5 flex justify-between">
              <dt className="text-gray-500">Brand</dt>
              <dd className="font-semibold text-ink">{product.brand}</dd>
            </div>
            <div className="py-2.5 flex justify-between">
              <dt className="text-gray-500">Category</dt>
              <dd className="font-semibold text-ink">{product.category?.name}</dd>
            </div>
            <div className="py-2.5 flex justify-between">
              <dt className="text-gray-500">Pack Unit</dt>
              <dd className="font-semibold text-ink">{product.unitLabel}</dd>
            </div>
            {(product.specifications || []).map((spec, idx) => (
              <div key={idx} className="py-2.5 flex justify-between">
                <dt className="text-gray-500">{spec.label}</dt>
                <dd className="font-semibold text-ink">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Customer Reviews */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-100 p-6 shadow-card space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-ink">
              Customer Reviews ({reviews.length})
            </h2>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-extrabold">
              <Star className="w-3.5 h-3.5 fill-amber-400" /> {product.ratingsAverage?.toFixed(1)} / 5
            </span>
          </div>

          <form onSubmit={handleReviewSubmit} className="bg-surface rounded-2xl p-4 space-y-3 border border-gray-100">
            <h3 className="text-xs font-bold uppercase text-gray-500">Write a Review</h3>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                  className="p-1"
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
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-primary"
            />
            <textarea
              rows="2"
              required
              placeholder="Share your experience with quality and freshness..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition"
            >
              {submittingReview ? 'Submitting...' : 'Post Review'}
            </button>
          </form>

          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-400">No reviews yet. Be the first to review this item!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="border-b border-gray-100 pb-4 last:border-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-ink">{rev.user?.name || 'Customer'}</span>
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
          <h2 className="text-xl font-extrabold text-ink mb-5">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {relatedProducts.slice(0, 4).map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailsPage;
