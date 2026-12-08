import { body } from 'express-validator';

export const createOrderValidator = [
  body('customerInfo.fullName').trim().notEmpty().withMessage('Full name is required'),
  body('customerInfo.phone').trim().isLength({ min: 8, max: 15 }).withMessage('Valid mobile number is required'),
  body('customerInfo.email').trim().isEmail().withMessage('Valid email address is required'),
  body('shippingAddress.houseNo').trim().notEmpty().withMessage('House/Flat number is required'),
  body('shippingAddress.street').trim().notEmpty().withMessage('Street/Locality is required'),
  body('shippingAddress.city').trim().notEmpty().withMessage('City is required'),
  body('shippingAddress.state').trim().notEmpty().withMessage('State is required'),
  body('shippingAddress.pincode').trim().isLength({ min: 4, max: 10 }).withMessage('Valid PIN code is required'),
  body('deliveryPreferences.deliverySlot').trim().notEmpty().withMessage('Delivery slot is required'),
  body('deliveryPreferences.preferredDate').trim().notEmpty().withMessage('Preferred delivery date is required'),
  body('paymentMethod').isIn(['COD', 'RAZORPAY']).withMessage('Payment method must be COD or RAZORPAY'),
];
