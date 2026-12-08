import Coupon from '../../modules/coupons/coupon.model.js';
import StoreSettings from '../../modules/settings/storeSettings.model.js';
import { AppError } from '../utils/appError.js';



export const getOrCreateSettings = async () => {
  let settings = await StoreSettings.findOne();
  if (!settings) {
    settings = await StoreSettings.create({});
  }
  return settings;
};

export const evaluateCoupon = async (couponCode, subtotalAfterProductDiscount) => {
  if (!couponCode) return { coupon: null, couponDiscount: 0, message: null };

  const cleanCode = couponCode.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: cleanCode });

  if (!coupon || !coupon.isActive) {
    throw new AppError(`Coupon "${cleanCode}" is invalid or inactive.`, 400);
  }
  if (new Date(coupon.expiryDate) < new Date()) {
    throw new AppError(`Coupon "${cleanCode}" has expired.`, 400);
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    throw new AppError(`Coupon "${cleanCode}" usage limit has been reached.`, 400);
  }
  if (subtotalAfterProductDiscount < coupon.minOrderAmount) {
    throw new AppError(
      `Minimum order amount of ₹${coupon.minOrderAmount} required for "${cleanCode}".`,
      400
    );
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = (subtotalAfterProductDiscount * coupon.discountValue) / 100;
    if (coupon.maxDiscountLimit > 0) {
      discount = Math.min(discount, coupon.maxDiscountLimit);
    }
  } else {
    discount = coupon.discountValue;
  }

  discount = Math.min(Number(discount.toFixed(2)), subtotalAfterProductDiscount);
  return { coupon, couponDiscount: discount, message: 'Coupon applied successfully' };
};

export const calculateOrderTotals = async (cartItems, couponCode = '') => {
  const settings = await getOrCreateSettings();

  let mrpTotal = 0;
  let subtotal = 0;
  const resolvedItems = [];

  for (const item of cartItems) {
    const product = item.product;
    if (!product || !product.isActive) {
      throw new AppError(
        `Product "${product?.name || 'Unknown'}" is currently unavailable.`,
        400
      );
    }

    const quantity = Number(item.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw new AppError(`Invalid quantity for "${product.name}".`, 400);
    }
    if (!product.isLooseItem && !Number.isInteger(quantity)) {
      throw new AppError(`"${product.name}" only supports whole-number quantities.`, 400);
    }
    if (product.stock < quantity) {
      throw new AppError(
        `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
        400
      );
    }

    let unitRegularPrice = product.regularPrice;
    let unitDiscountedPrice = product.discountedPrice;
    let unitLabel = item.selectedUnitLabel || product.unitLabel || `${product.unitValue} ${product.unit}`;

    if (item.selectedUnitLabel && product.packOptions?.length) {
      const matchedPack = product.packOptions.find(
        (p) => p.label.toLowerCase() === item.selectedUnitLabel.toLowerCase()
      );
      if (matchedPack) {
        unitRegularPrice = matchedPack.regularPrice;
        unitDiscountedPrice = matchedPack.discountedPrice;
        unitLabel = matchedPack.label;
      }
    }

    const lineMrp = Number((unitRegularPrice * quantity).toFixed(2));
    const lineTotal = Number((unitDiscountedPrice * quantity).toFixed(2));

    mrpTotal += lineMrp;
    subtotal += lineTotal;

    resolvedItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0] || '',
      unitLabel,
      regularPrice: unitRegularPrice,
      unitPrice: unitDiscountedPrice,
      quantity,
      lineTotal,
    });
  }

  mrpTotal = Number(mrpTotal.toFixed(2));
  subtotal = Number(subtotal.toFixed(2));
  const productDiscount = Number(Math.max(0, mrpTotal - subtotal).toFixed(2));

  let couponDiscount = 0;
  let appliedCoupon = null;
  let couponError = null;

  if (couponCode) {
    try {
      const couponRes = await evaluateCoupon(couponCode, subtotal);
      couponDiscount = couponRes.couponDiscount;
      appliedCoupon = couponRes.coupon;
    } catch (err) {
      couponError = err.message;
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
  const deliveryCharge =
    subtotal === 0 || discountedSubtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.defaultDeliveryCharge;

  const taxAmount = Number(((discountedSubtotal * settings.taxRate) / 100).toFixed(2));
  const grandTotal = Number((discountedSubtotal + deliveryCharge + taxAmount).toFixed(2));

  return {
    resolvedItems,
    mrpTotal,
    subtotal,
    productDiscount,
    couponCode: appliedCoupon ? appliedCoupon.code : '',
    couponDiscount,
    couponError,
    deliveryCharge,
    freeDeliveryThreshold: settings.freeDeliveryThreshold,
    taxRate: settings.taxRate,
    taxAmount,
    grandTotal,
    settings,
  };
};
