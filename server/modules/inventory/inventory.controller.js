import Product from '../products/product.model.js';
import Inventory from './inventory.model.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';

export const getInventoryOverview = asyncHandler(async (req, res) => {
  const { filter = 'all', search = '' } = req.query;
  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
    ];
  }
  if (filter === 'out_of_stock') {
    query.stock = { $lte: 0 };
  }

  let products = await Product.find(query)
    .populate('category', 'name')
    .select('name sku brand category unitLabel stock lowStockThreshold discountedPrice isActive images')
    .sort({ stock: 1 })
    .lean();

  if (filter === 'low_stock') {
    products = products.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold);
  }

  const allProducts = await Product.find().select('stock lowStockThreshold').lean();
  const lowStockCount = allProducts.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
  const outOfStockCount = allProducts.filter((p) => p.stock <= 0).length;

  return sendResponse(
    res,
    200,
    {
      products,
      summary: {
        totalProducts: allProducts.length,
        lowStockCount,
        outOfStockCount,
      },
    },
    'Inventory retrieved'
  );
});

export const adjustStock = asyncHandler(async (req, res) => {
  const { productId, changeType = 'adjustment', quantityChange, newStock, note = '' } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found.', 404);

  const prev = product.stock;
  let updatedStock = prev;

  if (newStock !== undefined && newStock !== '') {
    updatedStock = Number(newStock);
  } else if (quantityChange !== undefined) {
    updatedStock = prev + Number(quantityChange);
  } else {
    throw new AppError('Provide either quantityChange or newStock.', 400);
  }

  if (updatedStock < 0) {
    throw new AppError('Resulting stock cannot be negative.', 400);
  }

  product.stock = Number(updatedStock.toFixed(2));
  await product.save();

  const log = await Inventory.create({
    product: product._id,
    changeType,
    quantityChange: Number((product.stock - prev).toFixed(2)),
    previousStock: prev,
    newStock: product.stock,
    note: note || `Manual ${changeType}`,
    updatedBy: req.user._id,
  });

  return sendResponse(res, 200, { product, log }, 'Inventory adjusted successfully');
});

export const getInventoryHistory = asyncHandler(async (req, res) => {
  const { productId } = req.query;
  const query = productId ? { product: productId } : {};

  const logs = await Inventory.find(query)
    .populate('product', 'name sku unitLabel')
    .populate('updatedBy', 'name email')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return sendResponse(res, 200, logs, 'Inventory history retrieved');
});
