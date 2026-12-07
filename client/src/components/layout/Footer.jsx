import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Phone, Mail, MapPin, Clock, MessageCircle, ShieldCheck, Truck, Leaf } from 'lucide-react';

const Footer = () => {
  const { settings, categories } = useSelector((s) => s.store);
  const whatsappUrl = `https://wa.me/${(settings.whatsappNumber || '919876543210').replace(/[^0-9]/g, '')}?text=Hi%20Low%20Price%20Store!%20I%20would%20like%20assistance%20with%20my%20grocery%20order.`;

  return (
    <footer className="bg-primary-dark text-white mt-10 sm:mt-16 mobile-bottom-clearance no-print">
      {/* Trust Strip */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5 text-lime-300" />
            </div>
            <div>
              <h4 className="font-bold text-sm">Same-Day Express Delivery</h4>
              <p className="text-xs text-green-100">Free delivery above ₹{settings.freeDeliveryThreshold || 499}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
              <Leaf className="w-5 h-5 text-lime-300" />
            </div>
            <div>
              <h4 className="font-bold text-sm">Farm-Fresh Quality Guarantee</h4>
              <p className="text-xs text-green-100">Handpicked daily & hygienically packed</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-lime-300" />
            </div>
            <div>
              <h4 className="font-bold text-sm">100% Secure Payments</h4>
              <p className="text-xs text-green-100">UPI, Cards, Razorpay & Cash on Delivery</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center font-black text-white">
              LP
            </div>
            <div>
              <h3 className="text-lg font-extrabold">{settings.storeName || 'Low Price Store'}</h3>
              <p className="text-[11px] text-green-200">{settings.tagline}</p>
            </div>
          </div>
          <p className="text-xs text-green-100 leading-relaxed mb-4">
            Your trusted neighborhood online supermarket delivering fresh fruits, vegetables, staples, dairy, and household essentials right to your kitchen.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold hover:opacity-90 transition"
          >
            <MessageCircle className="w-4 h-4" /> Order / Support on WhatsApp
          </a>
        </div>

        <div>
          <h4 className="font-bold text-sm mb-4 text-lime-300 uppercase tracking-wider">Quick Links</h4>
          <ul className="space-y-2 text-xs text-green-100">
            <li><Link to="/shop" className="hover:text-white transition">Shop All Groceries</Link></li>
            <li><Link to="/shop?dailyDeal=true" className="hover:text-white transition">Today&apos;s Daily Deals</Link></li>
            <li><Link to="/shop?bestSeller=true" className="hover:text-white transition">Best Selling Items</Link></li>
            <li><Link to="/track-order" className="hover:text-white transition">Track Your Order</Link></li>
            <li><Link to="/account" className="hover:text-white transition">My Account &amp; Orders</Link></li>
            <li><Link to="/cart" className="hover:text-white transition">Shopping Cart</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-sm mb-4 text-lime-300 uppercase tracking-wider">Top Categories</h4>
          <ul className="grid grid-cols-2 gap-2 text-xs text-green-100">
            {categories.slice(0, 10).map((cat) => (
              <li key={cat._id}>
                <Link to={`/shop?category=${cat.slug}`} className="hover:text-white transition truncate block">
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-sm mb-4 text-lime-300 uppercase tracking-wider">Store Contact</h4>
          <ul className="space-y-3 text-xs text-green-100">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-lime-300 shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-lime-300 shrink-0" />
              <span>{settings.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-lime-300 shrink-0" />
              <span>{settings.email}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-lime-300 shrink-0" />
              <span>{settings.businessHours}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-white/10 py-4 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-green-200">
          <p>© {new Date().getFullYear()} Low Price Store. All rights reserved.</p>
          <p>Currency: INR (₹) • Safe &amp; Hygienic Local Grocery Delivery</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
