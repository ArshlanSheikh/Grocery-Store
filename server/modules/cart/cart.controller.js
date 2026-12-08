import Cart from './cart.model.js';
import Product from '../products/product.model.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';
import { calculateOrderTotals, evaluateCoupon } from '../../shared/services/pricing.service.js';

const buildCartResponse = async (cart) => {
  if (!cart) {
    return {
      items: [],
      couponCode: '',
      totals: await calculateOrderTotals([], ''),
    };
  }
  await cart.populate('items.product');
  const validItems = cart.items.filter((i) => i.product && i.product.isActive);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }

  const totals = await calculateOrderTotals(validItems, cart.couponCode);
  return {
    items: validItems.map((item) => ({
      _id: item._id,
      product: item.product,
      quantity: item.quantity,
      selectedUnitLabel: item.selectedUnitLabel || item.product.unitLabel,
    })),
    couponCode: totals.couponCode,
    totals,
  };
};

export const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  const data = await buildCartResponse(cart);
  return sendResponse(res, 200, data, 'Cart retrieved');
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, selectedUnitLabel = '' } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError('Product not found or unavailable.', 404);
  }

  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    throw new AppError('Invalid quantity.', 400);
  }
  if (!product.isLooseItem && !Number.isInteger(qty)) {
    throw new AppError('This item only allows whole-number quantities.', 400);
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  const targetUnit = selectedUnitLabel || product.unitLabel;
  const existing = cart.items.find(
    (item) =>
      String(item.product) === String(productId) &&
      (item.selectedUnitLabel || product.unitLabel) === targetUnit
  );

  const newQty = existing ? existing.quantity + qty : qty;
  if (newQty > product.stock) {
    throw new AppError(`Only ${product.stock} left in stock for ${product.name}.`, 400);
  }

  if (existing) {
    existing.quantity = Number(newQty.toFixed(2));
  } else {
    cart.items.push({
      product: productId,
      quantity: Number(qty.toFixed(2)),
      selectedUnitLabel: targetUnit,
    });
  }

  await cart.save();
  const data = await buildCartResponse(cart);
  return sendResponse(res, 200, data, 'Added to cart');
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found.', 404);

  const item = cart.items.id(req.params.itemId);
  if (!item) throw new AppError('Cart item not found.', 404);

  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    item.deleteOne();
  } else {
    const product = await Product.findById(item.product);
    if (!product) throw new AppError('Product not found.', 404);
    if (qty > product.stock) {
      throw new AppError(`Only ${product.stock} left in stock for ${product.name}.`, 400);
    }
    item.quantity = Number(qty.toFixed(2));
  }

  await cart.save();
  const data = await buildCartResponse(cart);
  return sendResponse(res, 200, data, 'Cart updated');
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found.', 404);

  const item = cart.items.id(req.params.itemId);
  if (item) {
    item.deleteOne();
    await cart.save();
  }

  const data = await buildCartResponse(cart);
  return sendResponse(res, 200, data, 'Item removed from cart');
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    cart.couponCode = '';
    await cart.save();
  }
  const data = await buildCartResponse(cart);
  return sendResponse(res, 200, data, 'Cart cleared');
});

export const applyCouponToCart = asyncHandler(async (req, res) => {
  const { code } = req.body;
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw new AppError('Add items to your cart before applying a coupon.', 400);
  }

  const totalsWithoutCoupon = await calculateOrderTotals(cart.items, '');
  await evaluateCoupon(code, totalsWithoutCoupon.subtotal);

  cart.couponCode = code.trim().toUpperCase();
  await cart.save();

  const data = await buildCartResponse(cart);
  return sendResponse(res, 200, data, `Coupon ${cart.couponCode} applied!`);
});

export const removeCouponFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.couponCode = '';
    await cart.save();
  }
  const data = await buildCartResponse(cart);
  return sendResponse(res, 200, data, 'Coupon removed');
});

export const syncGuestCart = asyncHandler(async (req, res) => {
  const { items = [] } = req.body;
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  for (const guestItem of items) {
    const product = await Product.findById(guestItem.productId);
    if (!product || !product.isActive || product.stock <= 0) continue;

    const unitLabel = guestItem.selectedUnitLabel || product.unitLabel;
    const existing = cart.items.find(
      (i) =>
        String(i.product) === String(product._id) &&
        (i.selectedUnitLabel || product.unitLabel) === unitLabel
    );

    const desiredQty = Number(guestItem.quantity || 1);
    if (existing) {
      existing.quantity = Math.min(product.stock, existing.quantity + desiredQty);
    } else {
      cart.items.push({
        product: product._id,
        quantity: Math.min(product.stock, desiredQty),
        selectedUnitLabel: unitLabel,
      });
    }
  }

  await cart.save();
  const data = await buildCartResponse(cart);
  return sendResponse(res, 200, data, 'Cart synchronized');
});

export const previewTotals = asyncHandler(async (req, res) => {
  const { items = [], couponCode = '' } = req.body;
  const hydratedItems = [];
  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (product && product.isActive) {
      hydratedItems.push({
        product,
        quantity: item.quantity,
        selectedUnitLabel: item.selectedUnitLabel,
      });
    }
  }
  const totals = await calculateOrderTotals(hydratedItems, couponCode);
  return sendResponse(res, 200, totals, 'Totals calculated');
});
