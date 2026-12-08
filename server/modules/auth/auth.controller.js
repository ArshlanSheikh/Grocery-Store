import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../users/user.model.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });

const sendAuthResponse = (res, user, statusCode, message) => {
  const token = signToken(user._id);
  const days = Number(process.env.COOKIE_EXPIRE_DAYS || 7);
  const cookieName = user.role === 'admin' ? 'admin_token' : 'customer_token';

  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: days * 24 * 60 * 60 * 1000,
  });

  const safeUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatar: user.avatar,
    addresses: user.addresses,
    isActive: user.isActive,
  };

  return sendResponse(res, statusCode, { user: safeUser, token }, message);
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    phone: phone || '',
    password,
    role: 'customer',
  });

  return sendAuthResponse(res, user, 201, 'Account created successfully');
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, portal } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }
  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Please contact support.', 403);
  }

  if (portal === 'admin' && user.role !== 'admin') {
    throw new AppError('Access denied. Please use an Admin account.', 403);
  }
  if (portal === 'customer' && user.role === 'admin') {
    throw new AppError('Admin accounts must sign in via the Admin Portal (/admin/login).', 403);
  }

  return sendAuthResponse(res, user, 200, 'Logged in successfully');
});

export const logout = asyncHandler(async (req, res) => {
  const portal = req.body?.portal;
  const clearOpts = {
    httpOnly: true,
    expires: new Date(0),
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  };

  if (portal === 'admin') {
    res.cookie('admin_token', '', clearOpts);
  } else if (portal === 'customer') {
    res.cookie('customer_token', '', clearOpts);
  } else {
    res.cookie('token', '', clearOpts);
    res.cookie('admin_token', '', clearOpts);
    res.cookie('customer_token', '', clearOpts);
  }

  return sendResponse(res, 200, null, 'Logged out successfully');
});

export const getMe = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, { user: req.user }, 'User profile retrieved');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new AppError('Email is required', 400);

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return sendResponse(
      res,
      200,
      { resetPreviewToken: null },
      'If an account exists with that email, a reset link has been generated.'
    );
  }

  const rawToken = user.createResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  return sendResponse(
    res,
    200,
    {
      resetToken: process.env.NODE_ENV !== 'production' ? rawToken : undefined,
    },
    'Password reset instructions have been prepared.'
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  if (!password || password.length < 6) {
    throw new AppError('Password must be at least 6 characters.', 400);
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    throw new AppError('Password reset token is invalid or has expired.', 400);
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  return sendAuthResponse(res, user, 200, 'Password reset successful');
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect.', 400);
  }

  user.password = newPassword;
  await user.save();

  return sendAuthResponse(res, user, 200, 'Password updated successfully');
});
