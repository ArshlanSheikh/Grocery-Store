import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Leaf,
  BadgePercent,
  Star,
  Mail,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import HeroSlider from '../components/home/HeroSlider';
import ProductCard from '../components/common/ProductCard';
import QuickViewModal from '../components/common/QuickViewModal';
import { ProductCardSkeleton, CategoryCardSkeleton } from '../components/common/Skeletons';
import { resolveImageUrl, formatPrice } from '../utils/formatters';

const TESTIMONIALS = [
  {
    name: 'Priya Nair',
    location: 'Indiranagar, Bengaluru',
    rating: 5,
    quote:
      'I switched all my weekly vegetable and staple shopping to Low Price Store. The produce arrives crisp within an hour, and prices beat our local supermarket every time.',
  },
  {
    name: 'Rohan Kulkarni',
    location: 'Koramangala, Bengaluru',
    rating: 5,
    quote:
      'Being able to order exact 500g or 1kg loose dals and fresh paneer with same-day evening slots makes meal prep effortless. Super clean packaging too!',
  },
  {
    name: 'Meera Krishnan',
    location: 'HSR Layout, Bengaluru',
    rating: 5,
    quote:
      'Their Daily Deals and WELCOME20 discount saved us over ₹800 on our monthly ration haul. Cash on delivery and Razorpay both work seamlessly.',
  },
];

const HomePage = () => {
  const { categories, settings } = useSelector((s) => s.store);

  const [bestSellers, setBestSellers] = useState([]);
  const [dailyDeals, setDailyDeals] = useState([]);
  const [freshProduce, setFreshProduce] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    document.title = 'Low Price Store — Everything You Need, At Prices You Love';
    const loadHomeData = async () => {
      setLoading(true);
      try {
        const [bestRes, dealsRes, produceRes, featRes, recentRes] = await Promise.all([
          api.get('/products?bestSeller=true&limit=8'),
          api.get('/products?dailyDeal=true&limit=8'),
          api.get('/products?category=fruits,vegetables&limit=8'),
          api.get('/products?featured=true&limit=8'),
          api.get('/products?sort=newest&limit=8'),
        ]);
        setBestSellers(bestRes.data.data.products || []);
        setDailyDeals(dealsRes.data.data.products || []);
        setFreshProduce(produceRes.data.data.products || []);
        setFeaturedProducts(featRes.data.data.products || []);
        setRecentProducts(recentRes.data.data.products || []);
      } catch (err) {
        console.error('Home load error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    toast.success('Subscribed! Weekly grocery deals will be sent to your inbox.');
    setNewsletterEmail('');
  };

  const spotlightDeal = dailyDeals[0];

  return (
    <div className="space-y-7 sm:space-y-10 pb-8">
      {/* 1. Promotional Banner Slider */}
      <HeroSlider freeDeliveryThreshold={settings.freeDeliveryThreshold || 499} />

      {/* 2. Compact Shop by Category Navigator */}
      <section className="app-container" aria-labelledby="categories-heading">
        <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4">
          <div className="min-w-0">
            <h2 id="categories-heading" className="section-heading">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop?browse=categories"
            className="text-xs sm:text-sm font-bold text-primary hover:text-primary-dark inline-flex items-center gap-1 shrink-0 min-h-[36px]"
          >
            See all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="relative">
          <div className="grid grid-rows-2 grid-flow-col auto-cols-[74px] xs:auto-cols-[80px] md:grid-rows-none md:grid-flow-row md:grid-cols-6 lg:grid-cols-8 gap-x-2.5 gap-y-3 sm:gap-x-4 sm:gap-y-5 overflow-x-auto md:overflow-visible snap-x no-scrollbar -mx-3 xs:-mx-4 px-3 xs:px-4 md:mx-0 md:px-0 pb-1">
            {categories.length === 0
              ? Array.from({ length: 8 }).map((_, idx) => <CategoryCardSkeleton key={idx} />)
              : categories.map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/shop?category=${cat.slug}`}
                    className="group snap-start flex flex-col items-center text-center min-w-0 py-0.5 focus:outline-none"
                  >
                    <div
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden mb-1.5 flex items-center justify-center shrink-0 ring-1 ring-black/5 group-hover:ring-primary/40 transition"
                      style={{ backgroundColor: cat.bgColor || '#F0FDF4' }}
                    >
                      <img
                        src={resolveImageUrl(cat.image)}
                        alt={cat.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                    <span className="text-[11px] sm:text-xs font-semibold text-ink group-hover:text-primary line-clamp-2 leading-tight px-0.5">
                      {cat.name}
                    </span>
                  </Link>
                ))}
          </div>

          {/* Subtle right-edge scroll cue on mobile */}
          <div
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-7 bg-gradient-to-l from-surface to-transparent md:hidden"
            aria-hidden="true"
          />
        </div>
      </section>

      {/* 3. Best Selling Groceries */}
      <section className="app-container">
        <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-4">
          <div className="min-w-0">
            <h2 className="section-heading">Best Selling Groceries</h2>
            <p className="text-xs sm:text-sm text-gray-500 truncate">
              Neighborhood favorites restocked daily
            </p>
          </div>
          <Link
            to="/shop?bestSeller=true"
            className="text-xs sm:text-sm font-bold text-primary hover:text-primary-dark inline-flex items-center gap-1 shrink-0 min-h-[36px]"
          >
            See More <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 xs:gap-3 sm:gap-4 lg:gap-5">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : bestSellers.map((prod) => (
                <ProductCard
                  key={prod._id}
                  product={prod}
                  onQuickView={setQuickViewProduct}
                />
              ))}
        </div>
      </section>

      {/* 4. Focused Offer Strip */}
      <section className="app-container">
        <div className="flex md:grid md:grid-cols-3 gap-3 sm:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-3 xs:-mx-4 px-3 xs:px-4 md:mx-0 md:px-0">
          <div className="w-[82%] xs:w-[74%] md:w-auto shrink-0 snap-start rounded-xl sm:rounded-2xl bg-primary-dark text-white p-4 sm:p-5 flex items-center justify-between gap-3 min-h-[132px]">
            <div className="min-w-0 flex-1 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-lime-300 block">
                Express Delivery
              </span>
              <h3 className="text-sm sm:text-lg font-extrabold leading-snug">
                Free Delivery Over ₹{settings.freeDeliveryThreshold || 499}
              </h3>
              <Link
                to="/shop"
                className="inline-flex items-center gap-1 text-xs font-bold text-lime-300 hover:underline pt-0.5"
              >
                Shop Now <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <img
              src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80"
              alt="Fresh produce"
              loading="lazy"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 border border-white/15"
            />
          </div>

          <div className="w-[82%] xs:w-[74%] md:w-auto shrink-0 snap-start rounded-xl sm:rounded-2xl bg-[#FFF7ED] border border-orange-200/80 text-ink p-4 sm:p-5 flex items-center justify-between gap-3 min-h-[132px]">
            <div className="min-w-0 flex-1 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-accent block">
                First Order Coupon
              </span>
              <h3 className="text-sm sm:text-lg font-extrabold leading-snug">
                20% OFF With WELCOME20
              </h3>
              <Link
                to="/shop?dailyDeal=true"
                className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline pt-0.5"
              >
                Grab Offer <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <img
              src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80"
              alt="Fresh tomatoes"
              loading="lazy"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0"
            />
          </div>

          <div className="w-[82%] xs:w-[74%] md:w-auto shrink-0 snap-start rounded-xl sm:rounded-2xl bg-[#FEFCE8] border border-amber-200/80 text-ink p-4 sm:p-5 flex items-center justify-between gap-3 min-h-[132px]">
            <div className="min-w-0 flex-1 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                Pantry Staples
              </span>
              <h3 className="text-sm sm:text-lg font-extrabold leading-snug">
                Up to 30% OFF Rice &amp; Oils
              </h3>
              <Link
                to="/shop?category=rice-atta-and-grains"
                className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 hover:underline pt-0.5"
              >
                Explore <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <img
              src="https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80"
              alt="Rice and grains"
              loading="lazy"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0"
            />
          </div>
        </div>
      </section>

      {/* 5. Daily Deals & Discounts + Spotlight Deal */}
      <section className="app-container">
        <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-4">
          <div className="min-w-0">
            <h2 className="section-heading">Daily Deals &amp; Discounts</h2>
            <p className="text-xs sm:text-sm text-gray-500 truncate">
              Limited-time price drops updated every morning
            </p>
          </div>
          <Link
            to="/shop?dailyDeal=true"
            className="text-xs sm:text-sm font-bold text-primary hover:text-primary-dark inline-flex items-center gap-1 shrink-0 min-h-[36px]"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-2.5 xs:gap-3 sm:gap-4">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : dailyDeals.slice(0, 6).map((prod) => (
                  <ProductCard
                    key={prod._id}
                    product={prod}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
          </div>

          {spotlightDeal && (
            <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 shadow-card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded-md bg-primary-light text-primary-dark text-xs font-extrabold">
                    Deal Of The Week
                  </span>
                  {spotlightDeal.discountPercent > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-accent text-white text-xs font-bold">
                      Save {spotlightDeal.discountPercent}%
                    </span>
                  )}
                </div>
                <Link
                  to={`/product/${spotlightDeal.slug}`}
                  className="block bg-surface rounded-xl overflow-hidden mb-3.5 aspect-[4/3]"
                >
                  <img
                    src={resolveImageUrl(spotlightDeal.images?.[0])}
                    alt={spotlightDeal.name}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <p className="text-xs font-semibold text-primary mb-0.5">{spotlightDeal.brand}</p>
                <Link
                  to={`/product/${spotlightDeal.slug}`}
                  className="text-base sm:text-lg font-extrabold text-ink hover:text-primary block mb-1.5"
                >
                  {spotlightDeal.name}
                </Link>
                <p className="text-xs text-gray-500 mb-4 line-clamp-2">
                  {spotlightDeal.description}
                </p>
              </div>

              <div>
                <div className="flex items-baseline gap-2 mb-3.5 flex-wrap">
                  <span className="text-xl sm:text-2xl font-extrabold text-primary-dark">
                    {formatPrice(spotlightDeal.discountedPrice)}
                  </span>
                  <span className="text-sm text-gray-400 line-through">
                    {formatPrice(spotlightDeal.regularPrice)}
                  </span>
                  <span className="text-xs text-gray-500">/ {spotlightDeal.unitLabel}</span>
                </div>
                <Link to={`/product/${spotlightDeal.slug}`} className="btn-primary w-full">
                  Grab This Deal <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. Fresh Fruits & Vegetables */}
      <section className="bg-primary-light/50 py-7 sm:py-9 border-y border-green-100">
        <div className="app-container">
          <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-4">
            <div className="min-w-0">
              <h2 className="section-heading">Fresh Fruits &amp; Vegetables</h2>
              <p className="text-xs sm:text-sm text-gray-600 truncate">
                Handpicked daily from local farms
              </p>
            </div>
            <Link
              to="/shop?category=fruits,vegetables"
              className="text-xs sm:text-sm font-bold text-primary-dark hover:text-primary inline-flex items-center gap-1 shrink-0 min-h-[36px]"
            >
              Shop Produce <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 xs:gap-3 sm:gap-4 lg:gap-5">
            {freshProduce.slice(0, 4).map((prod) => (
              <ProductCard
                key={prod._id}
                product={prod}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Featured Grocery Essentials */}
      <section className="app-container">
        <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-4">
          <div className="min-w-0">
            <h2 className="section-heading">Featured Grocery Essentials</h2>
            <p className="text-xs sm:text-sm text-gray-500 truncate">
              Top-rated pantry staples &amp; household picks
            </p>
          </div>
          <Link
            to="/shop?featured=true"
            className="text-xs sm:text-sm font-bold text-primary hover:text-primary-dark inline-flex items-center gap-1 shrink-0 min-h-[36px]"
          >
            See All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 xs:gap-3 sm:gap-4 lg:gap-5">
          {featuredProducts.slice(0, 4).map((prod) => (
            <ProductCard
              key={prod._id}
              product={prod}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      </section>

      {/* 8. Recently Added */}
      <section className="app-container">
        <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-4">
          <div className="min-w-0">
            <h2 className="section-heading">Recently Added to Store</h2>
            <p className="text-xs sm:text-sm text-gray-500 truncate">
              Fresh arrivals across all grocery categories
            </p>
          </div>
          <Link
            to="/shop?sort=newest"
            className="text-xs sm:text-sm font-bold text-primary hover:text-primary-dark inline-flex items-center gap-1 shrink-0 min-h-[36px]"
          >
            Explore New <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 xs:gap-3 sm:gap-4 lg:gap-5">
          {recentProducts.slice(0, 4).map((prod) => (
            <ProductCard
              key={prod._id}
              product={prod}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      </section>

      {/* 9. Clean Retail Value Strip (No nested card-in-card clutter) */}
      <section className="bg-white border-y border-gray-200/80 py-6 sm:py-8">
        <div className="app-container">
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {[
              {
                icon: BadgePercent,
                title: 'Everyday Wholesale Prices',
                desc: 'Direct farm & brand sourcing saves up to 35% on weekly groceries.',
              },
              {
                icon: Leaf,
                title: '100% Freshness Checked',
                desc: 'Produce and dairy quality-inspected before every dispatch.',
              },
              {
                icon: Truck,
                title: 'Flexible Same-Day Slots',
                desc: 'Morning, midday, evening, or night delivery windows.',
              },
              {
                icon: ShieldCheck,
                title: 'Safe & Easy Returns',
                desc: 'Instant doorstep replacement or refund with zero hassle.',
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-ink mb-0.5">{item.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Customer Testimonials */}
      <section className="app-container">
        <div className="mb-4 sm:mb-5">
          <h2 className="section-heading">Loved by Local Families</h2>
          <p className="text-xs sm:text-sm text-gray-500">
            4.8/5 average rating across verified doorstep deliveries
          </p>
        </div>
        <div className="flex md:grid md:grid-cols-3 gap-3 sm:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-3 xs:-mx-4 px-3 xs:px-4 md:mx-0 md:px-0">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="w-[84%] xs:w-[76%] md:w-auto shrink-0 snap-start bg-white rounded-xl sm:rounded-2xl border border-gray-200/80 p-4 sm:p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-2">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-2.5 pt-3 border-t border-gray-100">
                <div className="w-8 h-8 rounded-full bg-primary-light text-primary-dark font-extrabold text-xs flex items-center justify-center shrink-0">
                  {t.name[0]}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-ink truncate">{t.name}</p>
                  <p className="text-[11px] text-gray-400 truncate">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 11. Newsletter Subscription */}
      <section className="app-container">
        <div className="rounded-xl sm:rounded-2xl bg-primary-dark text-white p-5 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-lg min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-lime-300 uppercase tracking-wider mb-1">
              <Mail className="w-3.5 h-3.5" /> Weekly Savings Club
            </span>
            <h2 className="text-lg sm:text-2xl font-extrabold mb-1 leading-snug">
              Get Exclusive Grocery Coupons &amp; Fresh Harvest Alerts
            </h2>
            <p className="text-xs sm:text-sm text-green-100">
              Subscribe to receive weekend combo offers and seasonal fruit arrivals.
            </p>
          </div>
          <form
            onSubmit={handleNewsletter}
            className="flex flex-col xs:flex-row w-full lg:w-auto gap-2.5 max-w-md"
          >
            <input
              type="email"
              required
              inputMode="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 min-w-0 min-h-[44px] px-4 py-2.5 rounded-xl text-ink text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-accent hover:bg-orange-600 text-white font-bold text-sm transition shrink-0"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};

export default HomePage;
