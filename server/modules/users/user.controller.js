import User from './user.model.js';
import Order from '../orders/order.model.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body;
  const user = await User.findById(req.user._id);
  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;
  await user.save();

  return sendResponse(res, 200, { user }, 'Profile updated successfully');
});

export const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const addr = req.body;

  if (addr.isDefault || user.addresses.length === 0) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
    addr.isDefault = true;
  }

  user.addresses.push(addr);
  await user.save();
  return sendResponse(res, 201, { addresses: user.addresses }, 'Address added successfully');
});

export const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw new AppError('Address not found.', 404);

  if (req.body.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }
  Object.assign(address, req.body);
  await user.save();

  return sendResponse(res, 200, { addresses: user.addresses }, 'Address updated successfully');
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw new AppError('Address not found.', 404);

  const wasDefault = address.isDefault;
  address.deleteOne();
  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }
  await user.save();

  return sendResponse(res, 200, { addresses: user.addresses }, 'Address removed');
});

// Admin: list & search customers
export const adminListCustomers = asyncHandler(async (req, res) => {
  const { search = '', status = 'all', page = 1, limit = 20 } = req.query;
  const query = { role: 'customer' };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }
  if (status === 'active') query.isActive = true;
  if (status === 'inactive') query.isActive = false;

  const skip = (Number(page) - 1) * Number(limit);
  const [customers, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
    User.countDocuments(query),
  ]);

  const customerIds = customers.map((c) => c._id);
  const orderStats = await Order.aggregate([
    { $match: { user: { $in: customerIds } } },
    {
      $group: {
        _id: '$user',
        orderCount: { $sum: 1 },
        totalSpent: { $sum: '$grandTotal' },
      },
    },
  ]);

  const statMap = new Map(orderStats.map((s) => [String(s._id), s]));
  const enriched = customers.map((c) => ({
    ...c,
    orderCount: statMap.get(String(c._id))?.orderCount || 0,
    totalSpent: Number((statMap.get(String(c._id))?.totalSpent || 0).toFixed(2)),
  }));

  return sendResponse(res, 200, enriched, 'Customers retrieved', {
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
  });
});

export const adminGetCustomerDetails = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id).lean();
  if (!customer) throw new AppError('Customer not found.', 404);

  const orders = await Order.find({ user: customer._id }).sort({ createdAt: -1 }).lean();
  return sendResponse(res, 200, { customer, orders }, 'Customer details retrieved');
});

export const adminToggleCustomerStatus = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id);
  if (!customer) throw new AppError('Customer not found.', 404);
  if (customer.role === 'admin') throw new AppError('Cannot deactivate admin user.', 400);

  customer.isActive = !customer.isActive;
  await customer.save();

  return sendResponse(
    res,
    200,
    { customer },
    `Customer account ${customer.isActive ? 'activated' : 'deactivated'}`
  );
});
