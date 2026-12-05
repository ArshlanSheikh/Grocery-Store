import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight, Printer } from 'lucide-react';
import api from '../api/axios';
import { formatPrice } from '../utils/formatters';

const OrderSuccessPage = () => {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    document.title = `Order Confirmed ${orderNumber} | Low Price Store`;
    api
      .get(`/orders/track/${orderNumber}`)
      .then((res) => setOrder(res.data.data))
      .catch(() => {});
  }, [orderNumber]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-elevated p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-primary-light text-primary flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink mb-2">
          Thank You! Order Confirmed
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Your order <strong className="text-primary-dark">{orderNumber}</strong> has been received and is being prepared with care.
        </p>

        {order && (
          <div className="bg-surface rounded-2xl p-5 text-left text-sm space-y-2 mb-6 border border-gray-100">
            <div className="flex justify-between">
              <span className="text-gray-500">Order Status</span>
              <span className="font-bold text-primary-dark">{order.orderStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Delivery Slot</span>
              <span className="font-semibold text-ink">{order.deliveryPreferences?.deliverySlot}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Payment</span>
              <span className="font-semibold text-ink">
                {order.paymentMethod} ({order.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200 font-extrabold text-base">
              <span>Total Amount</span>
              <span className="text-primary-dark">{formatPrice(order.grandTotal)}</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 no-print">
          <Link
            to={`/track-order?order=${orderNumber}`}
            className="px-6 py-3 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-dark transition inline-flex items-center gap-2"
          >
            <Package className="w-4 h-4" /> Track Order
          </Link>
          <button
            onClick={() => window.print()}
            className="px-5 py-3 rounded-xl border border-gray-200 text-sm font-bold text-ink hover:border-primary inline-flex items-center gap-2"
          >
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
          <Link
            to="/shop"
            className="px-5 py-3 rounded-xl text-sm font-bold text-primary hover:underline inline-flex items-center gap-1"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
