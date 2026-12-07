import { useEffect, useState, useCallback } from 'react';
import { Search, Eye, Printer, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { formatPrice, formatDate } from '../../utils/formatters';

const ORDER_STATUSES = [
  'Order Placed',
  'Confirmed',
  'Processing',
  'Packed',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [riders, setRiders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      params.set('limit', '50');
      const [ordRes, riderRes] = await Promise.all([
        api.get(`/orders/admin/all?${params.toString()}`),
        api.get('/delivery/admin/personnel'),
      ]);
      setOrders(ordRes.data.data || []);
      setRiders(riderRes.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    document.title = 'Order Management | Admin — Low Price Store';
    loadOrders();
  }, [loadOrders]);

  const updateOrder = async (orderId, payload) => {
    try {
      const { data } = await api.patch(`/orders/admin/${orderId}/status`, payload);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.data : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(data.data);
      toast.success('Order updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h2 className="text-xl font-extrabold text-ink">Order Management</h2>
          <p className="text-xs text-gray-500">Update order lifecycle, assign riders, and print invoices</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, customer..."
              className="pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:border-primary"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold"
          >
            <option value="">All Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-x-auto no-print">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400">
              <th className="p-4 font-bold">Order ID</th>
              <th className="p-4 font-bold">Customer</th>
              <th className="p-4 font-bold">Date</th>
              <th className="p-4 font-bold">Payment</th>
              <th className="p-4 font-bold">Total</th>
              <th className="p-4 font-bold">Status</th>
              <th className="p-4 font-bold">Rider</th>
              <th className="p-4 font-bold text-right">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan="8" className="p-8 text-center text-gray-400">
                  Loading orders...
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order._id} className="hover:bg-surface/60">
                  <td className="p-4 font-extrabold text-primary-dark">{order.orderNumber}</td>
                  <td className="p-4">
                    <p className="font-bold text-ink">{order.customerInfo?.fullName}</p>
                    <p className="text-[11px] text-gray-400">{order.customerInfo?.phone}</p>
                  </td>
                  <td className="p-4 text-gray-500">{formatDate(order.createdAt)}</td>
                  <td className="p-4">
                    <span className="font-bold">{order.paymentMethod}</span>
                    <span
                      className={`block text-[10px] font-bold ${
                        order.paymentStatus === 'Paid' ? 'text-primary' : 'text-amber-600'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="p-4 font-extrabold text-ink">{formatPrice(order.grandTotal)}</td>
                  <td className="p-4">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => updateOrder(order._id, { orderStatus: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white font-bold text-[11px]"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4">
                    <select
                      value={order.deliveryPersonnel?._id || ''}
                      onChange={(e) =>
                        updateOrder(order._id, { deliveryPersonnelId: e.target.value })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[11px]"
                    >
                      <option value="">Unassigned</option>
                      {riders.map((r) => (
                        <option key={r._id} value={r._id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="px-3 py-1.5 rounded-lg bg-primary-light text-primary-dark font-bold hover:bg-primary hover:text-white inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> Invoice
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail / Printable Invoice Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-8 shadow-2xl space-y-5 safe-pb-lg">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-extrabold text-primary-dark">
                  Low Price Store — Tax Invoice
                </h3>
                <p className="text-xs text-gray-500">
                  Order {selectedOrder.orderNumber} • {formatDate(selectedOrder.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Print Invoice
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 rounded-xl bg-surface"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-surface rounded-2xl p-4">
              <div>
                <p className="font-bold text-gray-400 uppercase mb-1">Billed &amp; Shipped To</p>
                <p className="font-extrabold text-ink">{selectedOrder.customerInfo?.fullName}</p>
                <p>
                  {selectedOrder.shippingAddress?.houseNo}, {selectedOrder.shippingAddress?.street}
                </p>
                <p>
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} -{' '}
                  {selectedOrder.shippingAddress?.pincode}
                </p>
                <p>Phone: {selectedOrder.customerInfo?.phone}</p>
              </div>
              <div>
                <p className="font-bold text-gray-400 uppercase mb-1">Delivery &amp; Payment</p>
                <p>Slot: {selectedOrder.deliveryPreferences?.deliverySlot}</p>
                <p>Date: {selectedOrder.deliveryPreferences?.preferredDate}</p>
                <p>
                  Method: {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
                </p>
                <p className="font-bold text-primary-dark mt-1">
                  Status: {selectedOrder.orderStatus}
                </p>
              </div>
            </div>

            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-2">Item</th>
                  <th className="py-2">Unit</th>
                  <th className="py-2">Qty</th>
                  <th className="py-2 text-right">Price</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {selectedOrder.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 font-semibold text-ink">{item.name}</td>
                    <td className="py-2.5 text-gray-500">{item.unitLabel}</td>
                    <td className="py-2.5">{item.quantity}</td>
                    <td className="py-2.5 text-right">{formatPrice(item.unitPrice)}</td>
                    <td className="py-2.5 text-right font-bold">{formatPrice(item.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border-t border-gray-200 pt-3 space-y-1 text-xs max-w-xs ml-auto">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(selectedOrder.subtotal)}</span>
              </div>
              {selectedOrder.couponDiscount > 0 && (
                <div className="flex justify-between text-primary">
                  <span>Coupon ({selectedOrder.couponCode})</span>
                  <span>-{formatPrice(selectedOrder.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{formatPrice(selectedOrder.deliveryCharge)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{formatPrice(selectedOrder.taxAmount)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-sm pt-2 border-t border-gray-200">
                <span>Grand Total</span>
                <span className="text-primary-dark">{formatPrice(selectedOrder.grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
