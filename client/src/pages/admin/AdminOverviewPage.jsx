import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../../api/axios';
import { formatPrice, formatDate, resolveImageUrl } from '../../utils/formatters';

const AdminOverviewPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Admin Dashboard | Low Price Store';
    api
      .get('/analytics/overview')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 bg-white rounded-2xl border border-gray-100" />
        ))}
      </div>
    );
  }

  const { kpis, salesChart, statusBreakdown, recentOrders, bestSellingProducts, lowStockProducts } = data;

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatPrice(kpis.totalRevenue),
      icon: IndianRupee,
      tint: 'bg-green-50 text-primary-dark border-green-100',
    },
    {
      label: 'Total Orders',
      value: kpis.totalOrders,
      icon: ClipboardList,
      tint: 'bg-blue-50 text-blue-700 border-blue-100',
    },
    {
      label: 'Total Customers',
      value: kpis.totalCustomers,
      icon: Users,
      tint: 'bg-purple-50 text-purple-700 border-purple-100',
    },
    {
      label: 'Total Products',
      value: kpis.totalProducts,
      icon: ShoppingBag,
      tint: 'bg-amber-50 text-amber-700 border-amber-100',
    },
    {
      label: 'Pending Orders',
      value: kpis.pendingOrders,
      icon: Clock,
      tint: 'bg-orange-50 text-accent border-orange-100',
    },
    {
      label: 'Completed Orders',
      value: kpis.completedOrders,
      icon: CheckCircle2,
      tint: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    },
    {
      label: 'Low Stock Alerts',
      value: kpis.lowStockCount,
      icon: AlertTriangle,
      tint: 'bg-red-50 text-red-600 border-red-100',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-gray-100 p-5 shadow-card flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  {card.label}
                </p>
                <p className="text-2xl font-extrabold text-ink mt-1">{card.value}</p>
              </div>
              <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${card.tint}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts Row (matching UI Ref 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold text-ink">Revenue &amp; Orders Analytics</h2>
              <p className="text-xs text-gray-400">Online vs Cash on Delivery monthly revenue trends</p>
            </div>
            <Link
              to="/admin/reports"
              className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
            >
              Full Reports <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChart}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A34A" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip formatter={(val) => formatPrice(val)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Total Revenue"
                  stroke="#16A34A"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="onlineRevenue"
                  name="Online (Razorpay)"
                  stroke="#F97316"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Donut */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-card flex flex-col">
          <h2 className="text-base font-extrabold text-ink mb-1">Order Fulfilment</h2>
          <p className="text-xs text-gray-400 mb-4">Completed vs active vs cancelled</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusBreakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {statusBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100 text-center">
            {statusBreakdown.map((s) => (
              <div key={s.name}>
                <span className="text-[11px] font-bold text-gray-500 block">{s.name}</span>
                <span className="text-sm font-extrabold text-ink">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tables Row: Best Selling Products & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-100 p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-ink">Best Selling Products</h2>
            <Link to="/admin/products" className="text-xs font-bold text-primary hover:underline">
              Manage Products
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-gray-400 border-b border-gray-100">
                  <th className="pb-2.5 font-bold">Product</th>
                  <th className="pb-2.5 font-bold">Category</th>
                  <th className="pb-2.5 font-bold">Price</th>
                  <th className="pb-2.5 font-bold">Sold</th>
                  <th className="pb-2.5 font-bold">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bestSellingProducts.map((p) => (
                  <tr key={p._id} className="hover:bg-surface/60">
                    <td className="py-3 pr-3 flex items-center gap-2.5">
                      <img
                        src={resolveImageUrl(p.images?.[0])}
                        alt=""
                        className="w-8 h-8 rounded-lg object-cover bg-surface"
                      />
                      <span className="font-bold text-ink truncate max-w-[180px]">{p.name}</span>
                    </td>
                    <td className="py-3 text-gray-500">{p.category?.name}</td>
                    <td className="py-3 font-bold text-primary-dark">{formatPrice(p.discountedPrice)}</td>
                    <td className="py-3 font-bold">{p.soldCount}</td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold ${
                          p.stock <= p.lowStockThreshold
                            ? 'bg-red-50 text-red-600'
                            : 'bg-green-50 text-primary-dark'
                        }`}
                      >
                        {p.stock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-100 p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-primary hover:underline">
              See All
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentOrders.map((order) => (
              <div key={order._id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-extrabold text-ink">{order.orderNumber}</p>
                  <p className="text-gray-400">
                    {order.customerInfo?.fullName} • {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-primary-dark">{formatPrice(order.grandTotal)}</p>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-surface text-gray-600">
                    {order.orderStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Stock Products Alert */}
      {lowStockProducts.length > 0 && (
        <div className="bg-white rounded-2xl border border-red-100 p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold text-red-600 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Low Stock Products Requiring Restock
            </h2>
            <Link to="/admin/inventory" className="text-xs font-bold text-primary hover:underline">
              Adjust Inventory
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {lowStockProducts.map((p) => (
              <div key={p._id} className="p-3 rounded-xl bg-red-50/60 border border-red-100 text-xs">
                <p className="font-bold text-ink truncate">{p.name}</p>
                <p className="text-red-600 font-extrabold mt-1">
                  Only {p.stock} left (Threshold: {p.lowStockThreshold})
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOverviewPage;
