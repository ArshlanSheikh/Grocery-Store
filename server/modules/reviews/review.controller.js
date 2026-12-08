import Review from './review.model.js';
import Product from '../products/product.model.js';
import Order from '../orders/order.model.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';

const recalculateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      ratingsAverage: Number(stats[0].avgRating.toFixed(1)),
      ratingsCount: stats[0].count,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      ratingsAverage: 4.5,
      ratingsCount: 0,
    });
  }
};

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 })
    .lean();

  return sendResponse(res, 200, reviews, 'Reviews retrieved');
});

export const upsertProductReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, title, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found.', 404);

  const hasOrdered = await Order.exists({
    user: req.user._id,
    'items.product': productId,
    orderStatus: { $ne: 'Cancelled' },
  });

  const review = await Review.findOneAndUpdate(
    { product: productId, user: req.user._id },
    {
      rating: Number(rating),
      title: title || '',
      comment,
      isVerifiedPurchase: Boolean(hasOrdered),
    },
    { new: true, upsert: true, runValidators: true }
  ).populate('user', 'name avatar');

  await recalculateProductRating(product._id);

  return sendResponse(res, 201, review, 'Review submitted successfully');
});
