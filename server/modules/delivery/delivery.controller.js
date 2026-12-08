import DeliverySlot from './deliverySlot.model.js';
import DeliveryPersonnel from './deliveryPersonnel.model.js';
import { getOrCreateSettings } from '../../shared/services/pricing.service.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';

export const checkServiceability = asyncHandler(async (req, res) => {
  const { pincode = '' } = req.query;
  const settings = await getOrCreateSettings();
  const cleanPin = pincode.trim();
  const isServiceable =
    settings.serviceablePincodes.length === 0 || settings.serviceablePincodes.includes(cleanPin);

  return sendResponse(
    res,
    200,
    {
      pincode: cleanPin,
      isServiceable,
      deliveryCharge: settings.defaultDeliveryCharge,
      freeDeliveryThreshold: settings.freeDeliveryThreshold,
    },
    isServiceable ? 'Delivery available in your area!' : 'Sorry, we do not deliver to this PIN code yet.'
  );
});

export const getPublicDeliverySlots = asyncHandler(async (req, res) => {
  const slots = await DeliverySlot.find({ isActive: true }).sort({ startTime: 1 }).lean();
  return sendResponse(res, 200, slots, 'Delivery slots retrieved');
});

export const adminListDeliverySlots = asyncHandler(async (req, res) => {
  const slots = await DeliverySlot.find().sort({ startTime: 1 }).lean();
  return sendResponse(res, 200, slots, 'All delivery slots retrieved');
});

export const adminCreateDeliverySlot = asyncHandler(async (req, res) => {
  const slot = await DeliverySlot.create(req.body);
  return sendResponse(res, 201, slot, 'Delivery slot created');
});

export const adminUpdateDeliverySlot = asyncHandler(async (req, res) => {
  const slot = await DeliverySlot.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!slot) throw new AppError('Delivery slot not found.', 404);
  return sendResponse(res, 200, slot, 'Delivery slot updated');
});

export const adminDeleteDeliverySlot = asyncHandler(async (req, res) => {
  const slot = await DeliverySlot.findByIdAndDelete(req.params.id);
  if (!slot) throw new AppError('Delivery slot not found.', 404);
  return sendResponse(res, 200, null, 'Delivery slot deleted');
});

// Delivery Personnel
export const adminListDeliveryPersonnel = asyncHandler(async (req, res) => {
  const riders = await DeliveryPersonnel.find().sort({ createdAt: -1 }).lean();
  return sendResponse(res, 200, riders, 'Delivery personnel retrieved');
});

export const adminCreateDeliveryPersonnel = asyncHandler(async (req, res) => {
  const rider = await DeliveryPersonnel.create(req.body);
  return sendResponse(res, 201, rider, 'Delivery partner added');
});

export const adminUpdateDeliveryPersonnel = asyncHandler(async (req, res) => {
  const rider = await DeliveryPersonnel.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!rider) throw new AppError('Delivery partner not found.', 404);
  return sendResponse(res, 200, rider, 'Delivery partner updated');
});

export const adminDeleteDeliveryPersonnel = asyncHandler(async (req, res) => {
  const rider = await DeliveryPersonnel.findByIdAndDelete(req.params.id);
  if (!rider) throw new AppError('Delivery partner not found.', 404);
  return sendResponse(res, 200, null, 'Delivery partner removed');
});
