import { getOrCreateSettings } from '../../shared/services/pricing.service.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';
import { uploadFileToStorage } from '../../shared/middleware/upload.middleware.js';

export const getStoreSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  return sendResponse(res, 200, settings, 'Store settings retrieved');
});

export const updateStoreSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  const body = req.body;

  const allowedFields = [
    'storeName',
    'tagline',
    'email',
    'phone',
    'whatsappNumber',
    'address',
    'businessHours',
    'currency',
    'currencySymbol',
    'announcementText',
  ];
  allowedFields.forEach((f) => {
    if (body[f] !== undefined) settings[f] = body[f];
  });

  if (body.taxRate !== undefined) settings.taxRate = Number(body.taxRate);
  if (body.defaultDeliveryCharge !== undefined) {
    settings.defaultDeliveryCharge = Number(body.defaultDeliveryCharge);
  }
  if (body.freeDeliveryThreshold !== undefined) {
    settings.freeDeliveryThreshold = Number(body.freeDeliveryThreshold);
  }
  if (body.razorpayEnabled !== undefined) {
    settings.razorpayEnabled = body.razorpayEnabled === true || body.razorpayEnabled === 'true';
  }
  if (body.codEnabled !== undefined) {
    settings.codEnabled = body.codEnabled === true || body.codEnabled === 'true';
  }
  if (body.serviceablePincodes !== undefined) {
    settings.serviceablePincodes = Array.isArray(body.serviceablePincodes)
      ? body.serviceablePincodes
      : String(body.serviceablePincodes)
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean);
  }
  if (body.socialLinks) {
    settings.socialLinks =
      typeof body.socialLinks === 'string'
        ? JSON.parse(body.socialLinks)
        : { ...settings.socialLinks, ...body.socialLinks };
  }

  if (req.file) {
    settings.logo = await uploadFileToStorage(req.file, 'low-price-store/branding');
  } else if (body.logo !== undefined) {
    settings.logo = body.logo;
  }

  await settings.save();
  return sendResponse(res, 200, settings, 'Store settings updated successfully');
});
