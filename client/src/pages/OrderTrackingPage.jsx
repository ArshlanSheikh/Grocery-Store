import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  Package,
  Truck,
  Clock,
  XCircle,
  ClipboardCheck,
  Box,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { formatPrice, formatDate, resolveImageUrl } from '../utils/formatters';

const ORDER_STEPS = [
  { status: 'Order Placed', icon: ClipboardCheck },
  { status: 'Confirmed', icon: CheckCircle2 },
  { status: 'Processing', icon: Clock },
  { status: 'Packed', icon: Box },
  { status: 'Out for Delivery', icon: Truck },
  { status: 'Delivered', icon: Package },
];

const OrderTrackingPage = () => {
  const [searchParams] = useSearchParams();
  const [orderInput, setOrderInput] = useState(searchParams.get('order') || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchOrder = async (num) => {
    if (!num.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/orders/track/${encodeURIComponent(num.trim())}`);
      setOrder(data.data);
    } catch (err) {
      setOrder(null);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Track Your Order | Low Price Store';
    const initial = searchParams.get('order');
    if (initial) fetchOrder(initial);
  }, [searchParams]);

  const currentStepIdx = order
    ? ORDER_STEPS.findIndex((s) => s.status === order.orderStatus)
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-card text-center">
        <h1 className="text-2xl font-extrabold text-ink mb-2">Track Your Grocery Order</h1>
        <p className="text-xs sm:text-sm text-gray-500 mb-6">
          Enter your Low Price Store order number (e.g. LPS-202601) to view live progress.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrder(orderInput);
          }}
          className="flex max-w-md mx-auto gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={orderInput}
              onChange={(e) => setOrderInput(e.target.value)}
              placeholder="Enter Order ID (e.g. LPS-202601)"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm uppercase font-semibold focus:outline-none focus:border-primary"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-dark transition"
          >
            {loading ? 'Checking...' : 'Track'}
          </button>
        </form>
      </div>

      {order && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-card space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">Order Number</p>
              <h2 className="text-xl font-extrabold text-primary-dark">{order.orderNumber}</h2>
              <p className="text-xs text-gray-500">Placed on {formatDate(order.createdAt)}</p>
            </div>
            <div className="text-right">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold ${
                  order.orderStatus === 'Cancelled'
                    ? 'bg-red-50 text-red-600'
                    : 'bg-primary-light text-primary-dark'
                }`}
              >
                {order.orderStatus}
              </span>
              <p className="text-xs text-gray-500 mt-1">
                Total: <strong className="text-ink">{formatPrice(order.grandTotal)}</strong>
              </p>
            </div>
          </div>

          {/* Visual Order Progress Timeline */}
          {order.orderStatus === 'Cancelled' ? (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-100 flex items-center gap-3 text-red-700 text-sm font-semibold">
              <XCircle className="w-6 h-6 shrink-0" />
              <span>This order was cancelled. Any prepaid amount has been marked for refund.</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              {ORDER_STEPS.map((s, idx) => {
                const Icon = s.icon;
                const completed = idx <= currentStepIdx;
                return (
                  <div
                    key={s.status}
                    className={`p-3 rounded-2xl border text-center flex flex-col items-center gap-2 transition ${
                      completed
                        ? 'bg-primary-light/70 border-primary/30 text-primary-dark'
                        : 'bg-surface border-gray-100 text-gray-400'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center ${
                        completed ? 'bg-primary text-white' : 'bg-white text-gray-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-bold leading-tight">{s.status}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Delivery Info & Items */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-surface rounded-2xl p-4">
            <div>
              <p className="font-bold text-gray-400 uppercase mb-1">Delivery Schedule</p>
              <p className="font-bold text-ink">{order.deliveryPreferences?.deliverySlot}</p>
              <p className="text-gray-500">
                Date: {order.deliveryPreferences?.preferredDate} • {order.shippingAddress?.city} (
                {order.shippingAddress?.pincode})
              </p>
            </div>
            {order.deliveryPersonnel && (
              <div>
                <p className="font-bold text-gray-400 uppercase mb-1">Delivery Partner</p>
                <p className="font-bold text-ink">{order.deliveryPersonnel.name}</p>
                <p className="text-gray-500">
                  {order.deliveryPersonnel.vehicleType} • Phone: {order.deliveryPersonnel.phone}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-ink">Items in Order</h3>
            {order.items?.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 py-2 border-b border-gray-50 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={resolveImageUrl(item.image)}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover bg-surface"
                  />
                  <div>
                    <p className="text-sm font-bold text-ink">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {item.quantity} × {item.unitLabel}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-ink">
                  {formatPrice(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTrackingPage;
