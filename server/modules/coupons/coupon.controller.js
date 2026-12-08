import Coupon from './coupon.model.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';
import { evaluateCoupon } from '../../shared/services/pricing.service.js';

export const listPublicCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find({
    isActive: true,
    expiryDate: { $gt: new Date() },
  })
    .select('code description discountType discountValue minOrderAmount maxDiscountLimit expiryDate')
    .sort({ createdAt: -1 })
    .lean();

  return sendResponse(res, 200, coupons, 'Active coupons retrieved');
});

export const validateCouponCode = asyncHandler(async (req, res) => {
  const { code, subtotal = 0 } = req.body;
  const result = await evaluateCoupon(code, Number(subtotal));
  return sendResponse(res, 200, result, 'Coupon is valid');
});

export const adminListCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  return sendResponse(res, 200, coupons, 'All coupons retrieved');
});

export const adminCreateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create({
    ...req.body,
    code: req.body.code.trim().toUpperCase(),
  });
  return sendResponse(res, 201, coupon, 'Coupon created successfully');
});

export const adminUpdateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(
    req.params.id,
    {
      ...req.body,
      ...(req.body.code ? { code: req.body.code.trim().toUpperCase() } : {}),
    },
    { new: true, runValidators: true }
  );
  if (!coupon) throw new AppError('Coupon not found.', 404);
  return sendResponse(res, 200, coupon, 'Coupon updated successfully');
});

export const adminDeleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new AppError('Coupon not found.', 404);
  return sendResponse(res, 200, null, 'Coupon deleted successfully');
});
