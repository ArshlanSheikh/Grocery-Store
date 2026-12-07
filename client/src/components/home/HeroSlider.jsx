import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const HeroSlider = ({ freeDeliveryThreshold = 499 }) => {
  const slides = [
    {
      id: 'fresh-harvest',
      badge: 'UP TO 30% OFF',
      title: 'Farm-Fresh Produce Delivered Fast',
      description:
        'Handpicked fruits, crisp vegetables, and morning dairy at everyday neighborhood prices.',
      ctaLabel: 'Shop Produce',
      ctaTo: '/shop?category=fruits,vegetables',
      image:
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',
      imageAlt: 'Fresh grocery basket with fruits and vegetables',
      scrim: 'from-[#0E3B2B]/90 via-[#0E3B2B]/65 to-[#0E3B2B]/15',
      badgeClass: 'bg-lime-300 text-[#0E3B2B]',
    },
    {
      id: 'welcome-offer',
      badge: 'CODE: WELCOME20',
      title: 'Flat 20% OFF Your First Order',
      description: `Plus free doorstep delivery on grocery baskets above ₹${freeDeliveryThreshold}.`,
      ctaLabel: 'Grab Daily Deals',
      ctaTo: '/shop?dailyDeal=true',
      image:
        'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=80',
      imageAlt: 'Fresh salad greens and organic vegetables',
      scrim: 'from-[#1B3B2B]/90 via-[#1B3B2B]/65 to-[#1B3B2B]/15',
      badgeClass: 'bg-accent text-white',
    },
    {
      id: 'pantry-staples',
      badge: 'WHOLESALE SAVINGS',
      title: 'Stock Up on Rice, Atta & Oils',
      description:
        'Trusted kitchen staples and flexible 500g or 1kg packs delivered in 30–90 min slots.',
      ctaLabel: 'Explore Staples',
      ctaTo: '/shop?category=rice-atta-and-grains',
      image:
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80',
      imageAlt: 'Grains and kitchen pantry staples',
      scrim: 'from-[#1F2937]/90 via-[#1F2937]/65 to-[#1F2937]/15',
      badgeClass: 'bg-amber-300 text-ink',
    },
  ];

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (paused || prefersReduced) return undefined;

    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const goPrev = () => setActive((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActive((prev) => (prev + 1) % slides.length);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current !== null) {
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) goNext();
        else goPrev();
      }
      touchStartX.current = null;
    }
    setPaused(false);
  };

  return (
    <section className="app-container pt-3 sm:pt-4" aria-label="Promotional offers">
      <div
        className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-primary-dark shadow-card group"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Slides Track */}
        <div
          className="flex transition-transform duration-500 ease-out will-change-transform"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              className="relative w-full shrink-0 h-[196px] xs:h-[210px] sm:h-[260px] lg:h-[310px] overflow-hidden"
            >
              <img
                src={slide.image}
                alt={slide.imageAlt}
                loading={idx === 0 ? 'eager' : 'lazy'}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                className={`absolute inset-0 bg-gradient-to-r ${slide.scrim}`}
                aria-hidden="true"
              />

              <div className="relative z-10 h-full flex flex-col justify-center px-4 xs:px-5 sm:px-9 lg:px-12 max-w-[92%] sm:max-w-xl text-white">
                <span
                  className={`inline-block w-fit px-2.5 py-0.5 rounded-md text-[10px] sm:text-xs font-extrabold tracking-wide uppercase mb-2 ${slide.badgeClass}`}
                >
                  {slide.badge}
                </span>

                <h1
                  className="font-extrabold leading-[1.16] tracking-tight mb-1.5 sm:mb-2"
                  style={{ fontSize: 'clamp(1.2rem, 3.4vw, 2.25rem)' }}
                >
                  {slide.title}
                </h1>

                <p className="text-xs sm:text-sm text-gray-100/95 line-clamp-2 mb-3 sm:mb-4 max-w-md">
                  {slide.description}
                </p>

                <Link
                  to={slide.ctaTo}
                  className="w-fit min-h-[38px] sm:min-h-[42px] px-4 sm:px-5 py-2 rounded-lg sm:rounded-xl bg-white text-primary-dark font-extrabold text-xs sm:text-sm hover:bg-lime-300 transition inline-flex items-center gap-1.5 shadow-sm"
                >
                  <span>{slide.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Tablet/Desktop Previous / Next Controls */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous banner"
          className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 text-ink hover:bg-white shadow items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next banner"
          className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 text-ink hover:bg-white shadow items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Compact Pagination Dots */}
        <div
          className="absolute bottom-2.5 sm:bottom-3 inset-x-0 z-20 flex items-center justify-center gap-1.5"
          role="tablist"
          aria-label="Slide pagination"
        >
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={idx === active}
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => setActive(idx)}
              className="py-1 px-0.5 flex items-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-all ${
                  idx === active ? 'w-5 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/80'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSlider;
