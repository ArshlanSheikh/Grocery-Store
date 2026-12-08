import Order from './order.model.js';
import Cart from '../cart/cart.model.js';
import Product from '../products/product.model.js';
import Coupon from '../coupons/coupon.model.js';
import Payment from '../payments/payment.model.js';
import Inventory from '../inventory/inventory.model.js';
import DeliveryPersonnel from '../delivery/deliveryPersonnel.model.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';
import { calculateOrderTotals } from '../../shared/services/pricing.service.js';

const restoreOrderStock = async (order, userId) => {
  if (order.stockRestored) return;

  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (product) {
      const prev = product.stock;
      product.stock = Number((product.stock + item.quantity).toFixed(2));
      product.soldCount = Math.max(0, product.soldCount - item.quantity);
      await product.save();

      await Inventory.create({
        product: product._id,
        changeType: 'cancellation_restore',
        quantityChange: item.quantity,
        previousStock: prev,
        newStock: product.stock,
        note: `Stock restored from cancelled order ${order.orderNumber}`,
        updatedBy: userId,
      });
    }
  }
  order.stockRestored = true;
};

export const placeOrder = asyncHandler(async (req, res) => {
  const { customerInfo, shippingAddress, deliveryPreferences, paymentMethod, couponCode, items: payloadItems } =
    req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  let orderSourceItems = cart?.items || [];

  // Allow direct Buy Now or fallback items if passed cleanly (prices still computed server-side)
  if ((!orderSourceItems || orderSourceItems.length === 0) && Array.isArray(payloadItems) && payloadItems.length > 0) {
    orderSourceItems = [];
    for (const pItem of payloadItems) {
      const prod = await Product.findById(pItem.productId);
      if (prod) {
        orderSourceItems.push({
          product: prod,
          quantity: pItem.quantity,
          selectedUnitLabel: pItem.selectedUnitLabel || prod.unitLabel,
        });
      }
    }
  }

  if (!orderSourceItems || orderSourceItems.length === 0) {
    throw new AppError('Your cart is empty.', 400);
  }

  const effectiveCoupon = couponCode || cart?.couponCode || '';
  const totals = await calculateOrderTotals(orderSourceItems, effectiveCoupon);

  // Check pincode serviceability if configured
  const serviceable = totals.settings.serviceablePincodes || [];
  if (serviceable.length > 0 && !serviceable.includes(shippingAddress.pincode.trim())) {
    throw new AppError(
      `Sorry, delivery is not currently available for PIN code ${shippingAddress.pincode}.`,
      400
    );
  }

  if (paymentMethod === 'COD' && !totals.settings.codEnabled) {
    throw new AppError('Cash on Delivery is currently disabled.', 400);
  }
  if (paymentMethod === 'RAZORPAY' && !totals.settings.razorpayEnabled) {
    throw new AppError('Online payment is currently disabled.', 400);
  }

  // Deduct stock atomically per item
  for (const item of totals.resolvedItems) {
    const product = await Product.findById(item.product);
    if (!product || product.stock < item.quantity) {
      throw new AppError(`Insufficient stock for ${item.name}.`, 400);
    }
    const prevStock = product.stock;
    product.stock = Number((product.stock - item.quantity).toFixed(2));
    product.soldCount += item.quantity;
    await product.save();

    await Inventory.create({
      product: product._id,
      changeType: 'sale',
      quantityChange: -item.quantity,
      previousStock: prevStock,
      newStock: product.stock,
      note: 'Order placement deduction',
      updatedBy: req.user._id,
    });
  }

  if (totals.couponCode) {
    await Coupon.findOneAndUpdate(
      { code: totals.couponCode },
      { $inc: { usedCount: 1 } }
    );
  }

  const orderNumber = `LPS-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;

  const order = await Order.create({
    orderNumber,
    user: req.user._id,
    customerInfo,
    shippingAddress,
    deliveryPreferences,
    items: totals.resolvedItems,
    subtotal: totals.subtotal,
    productDiscount: totals.productDiscount,
    couponCode: totals.couponCode,
    couponDiscount: totals.couponDiscount,
    deliveryCharge: totals.deliveryCharge,
    taxAmount: totals.taxAmount,
    grandTotal: totals.grandTotal,
    paymentMethod,
    paymentStatus: 'Pending',
    orderStatus: 'Order Placed',
    statusHistory: [
      {
        status: 'Order Placed',
        note:
          paymentMethod === 'COD'
            ? 'Order placed with Cash on Delivery'
            : 'Order placed, awaiting online payment verification',
        updatedBy: req.user._id,
      },
    ],
  });

  await Payment.create({
    order: order._id,
    user: req.user._id,
    method: paymentMethod,
    amount: totals.grandTotal,
    currency: totals.settings.currency || 'INR',
    status: 'Pending',
    mode: paymentMethod === 'COD' ? 'cod' : 'simulated',
  });

  if (cart && (!payloadItems || payloadItems.length === 0)) {
    cart.items = [];
    cart.couponCode = '';
    await cart.save();
  }

  return sendResponse(res, 201, order, 'Order placed successfully');
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('deliveryPersonnel', 'name phone vehicleType')
    .sort({ createdAt: -1 })
    .lean();
  return sendResponse(res, 200, orders, 'Orders retrieved');
});

export const getOrderDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
  const query = isObjectId ? { _id: id } : { orderNumber: id.toUpperCase() };

  const order = await Order.findOne(query)
    .populate('deliveryPersonnel', 'name phone vehicleType vehicleNumber')
    .populate('user', 'name email phone')
    .lean();

  if (!order) throw new AppError('Order not found.', 404);
  if (req.user.role !== 'admin' && String(order.user._id || order.user) !== String(req.user._id)) {
    throw new AppError('Not authorized to view this order.', 403);
  }

  return sendResponse(res, 200, order, 'Order details retrieved');
});

export const trackOrderByNumber = asyncHandler(async (req, res) => {
  const { orderNumber } = req.params;
  const order = await Order.findOne({ orderNumber: orderNumber.trim().toUpperCase() })
    .select(
      'orderNumber orderStatus paymentMethod paymentStatus statusHistory deliveryPreferences shippingAddress.city shippingAddress.pincode items subtotal deliveryCharge taxAmount grandTotal createdAt'
    )
    .populate('deliveryPersonnel', 'name phone vehicleType')
    .lean();

  if (!order) throw new AppError(`No order found with number ${orderNumber}.`, 404);
  return sendResponse(res, 200, order, 'Order tracking details retrieved');
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found.', 404);
  if (String(order.user) !== String(req.user._id)) {
    throw new AppError('Not authorized to cancel this order.', 403);
  }

  const cancellableStatuses = ['Order Placed', 'Confirmed', 'Processing', 'Packed'];
  if (!cancellableStatuses.includes(order.orderStatus)) {
    throw new AppError(`Order cannot be cancelled once it is ${order.orderStatus}.`, 400);
  }

  order.orderStatus = 'Cancelled';
  order.cancellationReason = req.body.reason || 'Cancelled by customer';
  if (order.paymentStatus === 'Paid') {
    order.paymentStatus = 'Refunded';
  }
  order.statusHistory.push({
    status: 'Cancelled',
    note: order.cancellationReason,
    updatedBy: req.user._id,
  });

  await restoreOrderStock(order, req.user._id);
  await order.save();

  return sendResponse(res, 200, order, 'Order cancelled and eligible stock restored');
});

// Admin endpoints
export const adminListOrders = asyncHandler(async (req, res) => {
  const { search = '', status = '', paymentStatus = '', page = 1, limit = 20 } = req.query;
  const query = {};

  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
      { 'customerInfo.fullName': { $regex: search, $options: 'i' } },
      { 'customerInfo.phone': { $regex: search, $options: 'i' } },
      { 'customerInfo.email': { $regex: search, $options: 'i' } },
    ];
  }
  if (status) query.orderStatus = status;
  if (paymentStatus) query.paymentStatus = paymentStatus;

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('deliveryPersonnel', 'name phone vehicleType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Order.countDocuments(query),
  ]);

  return sendResponse(res, 200, orders, 'Orders retrieved', {
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
  });
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus, note, deliveryPersonnelId } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found.', 404);

  if (orderStatus && orderStatus !== order.orderStatus) {
    if (orderStatus === 'Cancelled') {
      await restoreOrderStock(order, req.user._id);
      order.cancellationReason = note || 'Cancelled by admin';
      if (order.paymentStatus === 'Paid') order.paymentStatus = 'Refunded';
    }
    order.orderStatus = orderStatus;
    if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'Paid';
      await Payment.findOneAndUpdate({ order: order._id }, { status: 'Captured' });
    }
    order.statusHistory.push({
      status: orderStatus,
      note: note || `Order status updated to ${orderStatus}`,
      updatedBy: req.user._id,
    });
  }

  if (paymentStatus) {
    order.paymentStatus = paymentStatus;
  }

  if (deliveryPersonnelId !== undefined) {
    if (deliveryPersonnelId) {
      const rider = await DeliveryPersonnel.findById(deliveryPersonnelId);
      if (!rider) throw new AppError('Delivery personnel not found.', 404);
      order.deliveryPersonnel = rider._id;
      rider.assignedOrdersCount += 1;
      await rider.save();
    } else {
      order.deliveryPersonnel = null;
    }
  }

  await order.save();
  const populated = await Order.findById(order._id).populate(
    'deliveryPersonnel',
    'name phone vehicleType vehicleNumber'
  );
  return sendResponse(res, 200, populated, 'Order updated successfully');
});
