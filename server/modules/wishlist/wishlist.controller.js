import Wishlist from './wishlist.model.js';
import Product from '../products/product.model.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
    path: 'products',
    populate: { path: 'category', select: 'name slug' },
  });
  return sendResponse(
    res,
    200,
    wishlist ? wishlist.products.filter(Boolean) : [],
    'Wishlist retrieved'
  );
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found.', 404);

  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  const idx = wishlist.products.findIndex((p) => String(p) === String(productId));
  let action = 'added';
  if (idx >= 0) {
    wishlist.products.splice(idx, 1);
    action = 'removed';
  } else {
    wishlist.products.push(productId);
  }
  await wishlist.save();

  const updated = await Wishlist.findById(wishlist._id).populate({
    path: 'products',
    populate: { path: 'category', select: 'name slug' },
  });

  return sendResponse(
    res,
    200,
    { products: updated.products.filter(Boolean), action },
    action === 'added' ? 'Added to wishlist' : 'Removed from wishlist'
  );
});
