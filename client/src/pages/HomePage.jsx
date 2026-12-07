import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowRight,
  Sparkles,
  Tag,
  ShieldCheck,
  Truck,
  Leaf,
  BadgePercent,
  Star,
  Mail,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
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
    <div className="space-y-8 sm:space-y-12 pb-10">
      {/* 1. Compact Mobile-First Hero Banner */}
      <section className="app-container pt-3 sm:pt-5">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-[28px] bg-gradient-to-br from-[#0F4C3A] via-primary-dark to-[#14532D] text-white p-4 xs:p-5 sm:p-8 lg:p-12 shadow-elevated">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-3 sm:space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] sm:text-xs font-bold text-lime-300 max-w-full">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {settings.tagline || 'Everything You Need, At Prices You Love.'}
                </span>
              </span>

              <h1
                className="font-extrabold leading-[1.14] tracking-tight"
                style={{ fontSize: 'clamp(1.45rem, 4.2vw, 2.9rem)' }}
              >
                Fresh <span className="text-lime-300">Groceries</span> Delivered Fast To Your Door
              </h1>

              <p className="text-xs sm:text-base text-green-100 max-w-xl leading-relaxed">
                Farm-fresh fruits, vegetables, dairy, aged basmati rice, and everyday essentials at unbeatable local prices.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <Link
                  to="/shop"
                  className="min-h-[44px] px-5 sm:px-6 py-2.5 rounded-xl sm:rounded-2xl bg-lime-400 text-primary-dark font-extrabold text-xs sm:text-sm hover:bg-lime-300 transition inline-flex items-center gap-1.5 shadow-md"
                >
                  Shop Now <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/shop?dailyDeal=true"
                  className="min-h-[44px] px-4 sm:px-6 py-2.5 rounded-xl sm:rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs sm:text-sm transition inline-flex items-center"
                >
                  Daily Deals
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-[11px] sm:text-xs text-green-100 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-lime-300 shrink-0" /> Free over ₹
                  {settings.freeDeliveryThreshold || 499}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-lime-300 shrink-0" /> 30–90 min slots
                </span>
                <span className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-lime-300 shrink-0" /> Code{' '}
                  <strong className="text-white">WELCOME20</strong>
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 hidden sm:flex justify-center">
              <div className="relative w-full max-w-md">
                <img
                  src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80"
                  alt="Fresh grocery basket"
                  className="rounded-3xl object-cover w-full h-56 lg:h-80 shadow-2xl border-4 border-white/15"
                />
                <div className="absolute -bottom-4 -left-4 bg-white text-ink rounded-2xl p-3.5 shadow-xl hidden md:flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center font-extrabold">
                    40%
                  </div>
                  <div>
                    <p className="text-xs font-extrabold">Daily Produce Saver</p>
                    <p className="text-[11px] text-gray-500">Fresh harvest every 6 AM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-lime-400/10 blur-3xl pointer-events-none" />
        </div>
      </section>

      {/* 2. Shop by Categories (Compact Blinkit/Zepto Tile Grid) */}
      <section className="app-container">
        <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-5">
          <div className="min-w-0">
            <h2 className="section-heading">Shop by Categories</h2>
            <p className="text-xs sm:text-sm text-gray-500 truncate">
              Explore {categories.length || 16} fresh grocery aisles
            </p>
          </div>
          <Link
            to="/shop?browse=categories"
            className="text-xs sm:text-sm font-bold text-primary hover:text-primary-dark inline-flex items-center gap-1 shrink-0 min-h-[36px]"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-3 xs:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-3">
          {categories.length === 0
            ? Array.from({ length: 8 }).map((_, idx) => <CategoryCardSkeleton key={idx} />)
            : categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/shop?category=${cat.slug}`}
                  className="group bg-white rounded-2xl border border-gray-100 p-2 sm:p-3 shadow-card hover:shadow-elevated hover:border-primary/30 transition flex flex-col items-center text-center min-w-0"
                >
                  <div
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl overflow-hidden mb-1.5 sm:mb-2 flex items-center justify-center shrink-0"
                    style={{ backgroundColor: cat.bgColor || '#F0FDF4' }}
                  >
                    <img
                      src={resolveImageUrl(cat.image)}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-[11px] sm:text-xs font-bold text-ink group-hover:text-primary line-clamp-2 leading-tight">
                    {cat.name}
                  </span>
                </Link>
              ))}
        </div>
      </section>

      {/* 3. Promotional Banners (Swipeable on mobile, 3-col grid on md+) */}
      <section className="app-container">
        <div className="flex md:grid md:grid-cols-3 gap-3 sm:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-3 xs:-mx-4 px-3 xs:px-4 md:mx-0 md:px-0">
          <div className="w-[84%] xs:w-[76%] md:w-auto shrink-0 snap-start rounded-2xl sm:rounded-3xl bg-primary-dark text-white p-4 sm:p-6 flex items-center justify-between gap-3 min-h-[144px] sm:min-h-[175px]">
            <div className="min-w-0 flex-1 space-y-2">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-lime-300 block">
                Express Perk
              </span>
              <h3 className="text-base sm:text-xl font-extrabold leading-snug">
                Free Delivery Over ₹{settings.freeDeliveryThreshold || 499}
              </h3>
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] rounded-full bg-white text-primary-dark text-xs font-extrabold hover:bg-lime-300 transition"
              >
                Shop Now <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <img
              src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80"
              alt="Fresh produce"
              loading="lazy"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shrink-0 border-2 border-white/20"
            />
          </div>

          <div className="w-[84%] xs:w-[76%] md:w-auto shrink-0 snap-start rounded-2xl sm:rounded-3xl bg-accent text-white p-4 sm:p-6 flex items-center justify-between gap-3 min-h-[144px] sm:min-h-[175px]">
            <div className="min-w-0 flex-1 space-y-2">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-orange-100 block">
                Quick Checkout
              </span>
              <h3 className="text-base sm:text-xl font-extrabold leading-snug">
                20% OFF First Order: WELCOME20
              </h3>
              <Link
                to="/shop?dailyDeal=true"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] rounded-full bg-white text-accent text-xs font-extrabold hover:bg-orange-50 transition"
              >
                Grab Offer <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <img
              src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80"
              alt="Fresh tomatoes"
              loading="lazy"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shrink-0 border-2 border-white/25"
            />
          </div>

          <div className="w-[84%] xs:w-[76%] md:w-auto shrink-0 snap-start rounded-2xl sm:rounded-3xl bg-amber-300 text-ink p-4 sm:p-6 flex items-center justify-between gap-3 min-h-[144px] sm:min-h-[175px]">
            <div className="min-w-0 flex-1 space-y-2">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-amber-900 block">
                Pantry Staples
              </span>
              <h3 className="text-base sm:text-xl font-extrabold leading-snug">
                Up to 30% OFF Rice, Atta &amp; Oils
              </h3>
              <Link
                to="/shop?category=rice-atta-and-grains"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] rounded-full bg-ink text-white text-xs font-extrabold hover:bg-primary-dark transition"
              >
                Explore <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <img
              src="https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80"
              alt="Rice and grains"
              loading="lazy"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shrink-0 border-2 border-white/40"
            />
          </div>
        </div>
      </section>

      {/* 4. Best Selling Groceries */}
      <section className="app-container">
        <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-5">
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

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 xs:gap-3 sm:gap-5">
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

      {/* 5. Daily Deals & Discounts + Spotlight Deal */}
      <section className="app-container">
        <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-5">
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
            <div className="lg:col-span-4 bg-white rounded-2xl sm:rounded-3xl border-2 border-primary/20 p-4 sm:p-6 shadow-elevated flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-3 py-1 rounded-full bg-primary-light text-primary-dark text-xs font-extrabold">
                    Deal Of The Week
                  </span>
                  {spotlightDeal.discountPercent > 0 && (
                    <span className="px-2.5 py-1 rounded-full bg-accent text-white text-xs font-bold">
                      Save {spotlightDeal.discountPercent}%
                    </span>
                  )}
                </div>
                <Link
                  to={`/product/${spotlightDeal.slug}`}
                  className="block bg-surface rounded-2xl overflow-hidden mb-3.5 aspect-[4/3]"
                >
                  <img
                    src={resolveImageUrl(spotlightDeal.images?.[0])}
                    alt={spotlightDeal.name}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <p className="text-xs font-semibold text-primary mb-1">{spotlightDeal.brand}</p>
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
                <Link
                  to={`/product/${spotlightDeal.slug}`}
                  className="btn-primary w-full"
                >
                  Grab This Deal <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. Fresh Fruits & Vegetables */}
      <section className="bg-primary-light/60 py-7 sm:py-10 border-y border-green-100">
        <div className="app-container">
          <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-5">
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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 xs:gap-3 sm:gap-5">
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
        <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-5">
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 xs:gap-3 sm:gap-5">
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
        <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-5">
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 xs:gap-3 sm:gap-5">
          {recentProducts.slice(0, 4).map((prod) => (
            <ProductCard
              key={prod._id}
              product={prod}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      </section>

      {/* 9. Why Choose Low Price Store */}
      <section className="app-container">
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-card p-4 sm:p-8 lg:p-10">
          <div className="text-center max-w-xl mx-auto mb-5 sm:mb-8">
            <h2 className="section-heading mb-1.5">Why Choose Low Price Store?</h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Built for busy families who refuse to compromise on freshness or savings.
            </p>
          </div>
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[
              {
                icon: BadgePercent,
                title: 'Everyday Wholesale Prices',
                desc: 'Direct sourcing from farms and brands lets us pass up to 35% savings to you.',
              },
              {
                icon: Leaf,
                title: '100% Freshness Checked',
                desc: 'Every fruit, vegetable, and dairy pouch is quality-inspected before dispatch.',
              },
              {
                icon: Truck,
                title: 'Flexible Same-Day Slots',
                desc: 'Pick morning, midday, evening, or night delivery windows that fit your schedule.',
              },
              {
                icon: ShieldCheck,
                title: 'Safe & Easy Returns',
                desc: 'Not happy with an item? Instant doorstep replacement or refund with zero hassle.',
              },
            ].map((item) => (
              <div key={item.title} className="p-4 sm:p-5 rounded-2xl bg-surface border border-gray-100">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-primary-light text-primary flex items-center justify-center mb-3">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-ink mb-1">{item.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Customer Testimonials */}
      <section className="app-container">
        <div className="text-center mb-5 sm:mb-6">
          <h2 className="section-heading">Loved by Local Families</h2>
          <p className="text-xs sm:text-sm text-gray-500">
            4.8/5 average rating across verified doorstep deliveries
          </p>
        </div>
        <div className="flex md:grid md:grid-cols-3 gap-3 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-3 xs:-mx-4 px-3 xs:px-4 md:mx-0 md:px-0">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="w-[86%] xs:w-[78%] md:w-auto shrink-0 snap-start bg-white rounded-2xl border border-gray-100 p-4 sm:p-6 shadow-card flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-2.5">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary-light text-primary-dark font-extrabold text-xs flex items-center justify-center shrink-0">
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
        <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-primary-dark to-primary text-white p-5 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-lg min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-lime-300 uppercase tracking-wider mb-1">
              <Mail className="w-3.5 h-3.5" /> Weekly Savings Club
            </span>
            <h2 className="text-lg sm:text-2xl font-extrabold mb-1 leading-snug">
              Get Exclusive Grocery Coupons &amp; Fresh Harvest Alerts
            </h2>
            <p className="text-xs sm:text-sm text-green-100">
              Subscribe to receive weekend combo offers and seasonal fruit arrivals. Zero spam.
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
