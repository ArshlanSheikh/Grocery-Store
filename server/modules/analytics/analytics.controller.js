import Order from '../orders/order.model.js';
import Product from '../products/product.model.js';
import User from '../users/user.model.js';
import DeliveryPersonnel from '../delivery/deliveryPersonnel.model.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';

export const getDashboardOverview = asyncHandler(async (req, res) => {
  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers,
    totalProducts,
    revenueAgg,
    recentOrders,
    bestSellingProducts,
    lowStockProducts,
    personnelStats,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({
      orderStatus: { $in: ['Order Placed', 'Confirmed', 'Processing', 'Packed', 'Out for Delivery'] },
    }),
    Order.countDocuments({ orderStatus: 'Delivered' }),
    Order.countDocuments({ orderStatus: 'Cancelled' }),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$grandTotal' } } },
    ]),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(7)
      .lean(),
    Product.find()
      .populate('category', 'name')
      .sort({ soldCount: -1 })
      .limit(6)
      .lean(),
    Product.find({ $expr: { $lte: ['$stock', '$lowStockThreshold'] } })
      .populate('category', 'name')
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    DeliveryPersonnel.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const totalRevenue = Number((revenueAgg[0]?.totalRevenue || 0).toFixed(2));

  // Monthly revenue & orders trend for past 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyAgg = await Order.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo }, orderStatus: { $ne: 'Cancelled' } } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        revenue: { $sum: '$grandTotal' },
        orders: { $sum: 1 },
        onlineRevenue: {
          $sum: { $cond: [{ $eq: ['$paymentMethod', 'RAZORPAY'] }, '$grandTotal', 0] },
        },
        codRevenue: {
          $sum: { $cond: [{ $eq: ['$paymentMethod', 'COD'] }, '$grandTotal', 0] },
        },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const salesChart = monthlyAgg.map((m) => ({
    label: `${monthNames[m._id.month - 1]} ${m._id.year}`,
    revenue: Number(m.revenue.toFixed(2)),
    onlineRevenue: Number(m.onlineRevenue.toFixed(2)),
    codRevenue: Number(m.codRevenue.toFixed(2)),
    orders: m.orders,
  }));

  const statusBreakdown = [
    { name: 'Delivered', value: completedOrders, color: '#16A34A' },
    { name: 'Active / Pending', value: pendingOrders, color: '#F97316' },
    { name: 'Cancelled', value: cancelledOrders, color: '#EF4444' },
  ];

  return sendResponse(
    res,
    200,
    {
      kpis: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalProducts,
        pendingOrders,
        completedOrders,
        cancelledOrders,
        lowStockCount: lowStockProducts.length,
      },
      salesChart,
      statusBreakdown,
      personnelStats,
      recentOrders,
      bestSellingProducts,
      lowStockProducts,
    },
    'Dashboard analytics retrieved'
  );
});

export const getSalesReports = asyncHandler(async (req, res) => {
  const { period = 'monthly', type = 'sales' } = req.query;

  if (type === 'products') {
    const products = await Product.find()
      .populate('category', 'name')
      .sort({ soldCount: -1 })
      .lean();
    const rows = products.map((p) => ({
      sku: p.sku,
      name: p.name,
      category: p.category?.name || '-',
      brand: p.brand,
      price: p.discountedPrice,
      stock: p.stock,
      soldCount: p.soldCount,
      estimatedRevenue: Number((p.soldCount * p.discountedPrice).toFixed(2)),
    }));
    return sendResponse(res, 200, rows, 'Product performance report generated');
  }

  if (type === 'customers') {
    const customers = await User.find({ role: 'customer' }).lean();
    const stats = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: '$user', orders: { $sum: 1 }, spent: { $sum: '$grandTotal' } } },
    ]);
    const map = new Map(stats.map((s) => [String(s._id), s]));
    const rows = customers.map((c) => ({
      name: c.name,
      email: c.email,
      phone: c.phone || '-',
      status: c.isActive ? 'Active' : 'Inactive',
      orders: map.get(String(c._id))?.orders || 0,
      totalSpent: Number((map.get(String(c._id))?.spent || 0).toFixed(2)),
      joinedAt: c.createdAt.toISOString().split('T')[0],
    }));
    return sendResponse(res, 200, rows, 'Customer report generated');
  }

  if (type === 'orders') {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(200).lean();
    const rows = orders.map((o) => ({
      orderNumber: o.orderNumber,
      customer: o.customerInfo.fullName,
      phone: o.customerInfo.phone,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      orderStatus: o.orderStatus,
      subtotal: o.subtotal,
      tax: o.taxAmount,
      delivery: o.deliveryCharge,
      grandTotal: o.grandTotal,
      date: new Date(o.createdAt).toISOString().split('T')[0],
    }));
    return sendResponse(res, 200, rows, 'Order report generated');
  }

  // Sales & Revenue aggregated by daily / weekly / monthly / yearly
  let groupFormat = '%Y-%m';
  if (period === 'daily') groupFormat = '%Y-%m-%d';
  else if (period === 'weekly') groupFormat = '%Y-W%V';
  else if (period === 'yearly') groupFormat = '%Y';

  const rows = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    {
      $group: {
        _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
        orders: { $sum: 1 },
        subtotal: { $sum: '$subtotal' },
        taxAmount: { $sum: '$taxAmount' },
        deliveryCharge: { $sum: '$deliveryCharge' },
        revenue: { $sum: '$grandTotal' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const formatted = rows.map((r) => ({
    period: r._id,
    orders: r.orders,
    subtotal: Number(r.subtotal.toFixed(2)),
    taxAmount: Number(r.taxAmount.toFixed(2)),
    deliveryCharge: Number(r.deliveryCharge.toFixed(2)),
    revenue: Number(r.revenue.toFixed(2)),
  }));

  return sendResponse(res, 200, formatted, 'Sales report generated');
});
