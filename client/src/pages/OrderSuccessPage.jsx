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
    <div className="max-w-2xl mx-auto px-3 xs:px-4 py-8 sm:py-12">
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-elevated p-5 sm:p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-primary-light text-primary flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-xl sm:text-3xl font-extrabold text-ink mb-2">
          Thank You! Order Confirmed
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mb-6 break-words">
          Your order <strong className="text-primary-dark">{orderNumber}</strong> has been received
          and is being prepared with care.
        </p>

        {order && (
          <div className="bg-surface rounded-2xl p-4 sm:p-5 text-left text-xs sm:text-sm space-y-2.5 mb-6 border border-gray-100">
            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Order Status</span>
              <span className="font-bold text-primary-dark text-right">{order.orderStatus}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Delivery Slot</span>
              <span className="font-semibold text-ink text-right">
                {order.deliveryPreferences?.deliverySlot}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Payment</span>
              <span className="font-semibold text-ink text-right">
                {order.paymentMethod} ({order.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between gap-3 pt-2 border-t border-gray-200 font-extrabold text-sm sm:text-base">
              <span>Total Amount</span>
              <span className="text-primary-dark">{formatPrice(order.grandTotal)}</span>
            </div>
          </div>
        )}

        <div className="flex flex-col xs:flex-row flex-wrap items-stretch xs:items-center justify-center gap-2.5 sm:gap-3 no-print">
          <Link to={`/track-order?order=${orderNumber}`} className="btn-primary px-6">
            <Package className="w-4 h-4" /> Track Order
          </Link>
          <button type="button" onClick={() => window.print()} className="btn-secondary px-5">
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
          <Link
            to="/shop"
            className="min-h-[44px] px-4 py-2 text-sm font-bold text-primary hover:underline inline-flex items-center justify-center gap-1"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
