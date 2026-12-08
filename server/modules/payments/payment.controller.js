import crypto from 'crypto';
import Order from '../orders/order.model.js';
import Payment from './payment.model.js';
import { getRazorpayInstance, isRazorpayConfigured } from '../../config/razorpay.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found.', 404);
  if (String(order.user) !== String(req.user._id)) {
    throw new AppError('Unauthorized payment attempt.', 403);
  }

  const amountPaise = Math.round(order.grandTotal * 100);

  if (isRazorpayConfigured()) {
    const razorpay = getRazorpayInstance();
    const rpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: order.orderNumber,
    });

    await Payment.findOneAndUpdate(
      { order: order._id },
      { razorpayOrderId: rpOrder.id, mode: 'live' }
    );

    return sendResponse(
      res,
      200,
      {
        mode: 'live',
        keyId: process.env.RAZORPAY_KEY_ID,
        razorpayOrderId: rpOrder.id,
        amount: amountPaise,
        currency: 'INR',
        orderNumber: order.orderNumber,
      },
      'Razorpay order created'
    );
  }

  // Configurable local simulation mode when Razorpay keys are not set in .env
  const simOrderId = `order_sim_${order.orderNumber}`;
  await Payment.findOneAndUpdate(
    { order: order._id },
    { razorpayOrderId: simOrderId, mode: 'simulated' }
  );

  return sendResponse(
    res,
    200,
    {
      mode: 'simulated',
      keyId: 'rzp_test_simulated',
      razorpayOrderId: simOrderId,
      amount: amountPaise,
      currency: 'INR',
      orderNumber: order.orderNumber,
    },
    'Simulated Razorpay order created'
  );
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature, simulatedSuccess } =
    req.body;

  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found.', 404);
  if (String(order.user) !== String(req.user._id)) {
    throw new AppError('Unauthorized payment verification.', 403);
  }

  if (isRazorpayConfigured()) {
    const expectedSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSig !== razorpay_signature) {
      await Payment.findOneAndUpdate({ order: order._id }, { status: 'Failed' });
      order.paymentStatus = 'Failed';
      await order.save();
      throw new AppError('Invalid payment signature verification.', 400);
    }
  } else if (!simulatedSuccess) {
    throw new AppError('Payment gateway is not configured and simulation was not confirmed.', 400);
  }

  const paymentId = razorpay_payment_id || `pay_sim_${Date.now()}`;
  await Payment.findOneAndUpdate(
    { order: order._id },
    {
      razorpayOrderId: razorpay_order_id || `order_sim_${order.orderNumber}`,
      razorpayPaymentId: paymentId,
      razorpaySignature: razorpay_signature || 'verified_test_mode',
      status: 'Captured',
    }
  );

  order.paymentStatus = 'Paid';
  if (order.orderStatus === 'Order Placed') {
    order.orderStatus = 'Confirmed';
    order.statusHistory.push({
      status: 'Confirmed',
      note: 'Online payment verified and order confirmed',
      updatedBy: req.user._id,
    });
  }
  await order.save();

  return sendResponse(res, 200, { order }, 'Payment verified successfully');
});

export const adminListPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find()
    .populate('order', 'orderNumber orderStatus grandTotal')
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return sendResponse(res, 200, payments, 'Payments retrieved');
});
