import Product from './product.model.js';
import Category from '../categories/category.model.js';
import Inventory from '../inventory/inventory.model.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';
import { slugify } from '../../shared/utils/slugify.js';
import { uploadFileToStorage } from '../../shared/middleware/upload.middleware.js';

export const listProducts = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    brand = '',
    minPrice,
    maxPrice,
    inStock,
    minDiscount,
    featured,
    bestSeller,
    dailyDeal,
    sort = 'newest',
    page = 1,
    limit = 16,
    includeInactive,
  } = req.query;

  const isAdminQuery = includeInactive === 'true' && req.user?.role === 'admin';
  const filter = isAdminQuery ? {} : { isActive: true };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
      { shortDescription: { $regex: search, $options: 'i' } },
    ];
  }

  if (category) {
    const catList = category.split(',').map((c) => c.trim());
    const catDocs = await Category.find({
      $or: [{ slug: { $in: catList } }, { _id: { $in: catList.filter((c) => c.match(/^[0-9a-fA-F]{24}$/)) } }],
    }).select('_id');
    if (catDocs.length > 0) {
      filter.category = { $in: catDocs.map((c) => c._id) };
    } else if (catList.some((c) => c.match(/^[0-9a-fA-F]{24}$/))) {
      filter.category = { $in: catList };
    } else {
      return sendResponse(res, 200, { products: [], brands: [] }, 'Products retrieved', {
        total: 0,
        page: 1,
        pages: 0,
      });
    }
  }

  if (brand) {
    const brandList = brand.split(',').map((b) => b.trim());
    filter.brand = { $in: brandList };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.discountedPrice = {};
    if (minPrice !== undefined && minPrice !== '') filter.discountedPrice.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.discountedPrice.$lte = Number(maxPrice);
  }

  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (minDiscount) filter.discountPercent = { $gte: Number(minDiscount) };
  if (featured === 'true') filter.isFeatured = true;
  if (bestSeller === 'true') filter.isBestSeller = true;
  if (dailyDeal === 'true') filter.isDailyDeal = true;

  let sortObj = { createdAt: -1 };
  if (sort === 'price_asc') sortObj = { discountedPrice: 1 };
  else if (sort === 'price_desc') sortObj = { discountedPrice: -1 };
  else if (sort === 'popularity') sortObj = { soldCount: -1, ratingsAverage: -1 };
  else if (sort === 'discount') sortObj = { discountPercent: -1 };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(60, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, total, availableBrands] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
    Product.distinct('brand', isAdminQuery ? {} : { isActive: true }),
  ]);

  return sendResponse(
    res,
    200,
    { products, brands: availableBrands.sort() },
    'Products retrieved',
    {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    }
  );
});

export const getProductBySlugOrId = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
  const query = isObjectId ? { _id: idOrSlug } : { slug: idOrSlug };

  const product = await Product.findOne(query).populate('category', 'name slug').lean();
  if (!product) throw new AppError('Product not found.', 404);

  const relatedProducts = await Product.find({
    category: product.category?._id,
    _id: { $ne: product._id },
    isActive: true,
  })
    .populate('category', 'name slug')
    .limit(6)
    .lean();

  return sendResponse(res, 200, { product, relatedProducts }, 'Product retrieved');
});

export const createProduct = asyncHandler(async (req, res) => {
  const body = req.body;
  let images = Array.isArray(body.images)
    ? body.images
    : typeof body.images === 'string' && body.images
    ? body.images.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  if (req.files && req.files.length > 0) {
    const uploaded = await Promise.all(
      req.files.map((file) => uploadFileToStorage(file, 'low-price-store/products'))
    );
    images = [...images, ...uploaded];
  }

  let specifications = body.specifications || [];
  if (typeof specifications === 'string') {
    try {
      specifications = JSON.parse(specifications);
    } catch {
      specifications = [];
    }
  }

  let packOptions = body.packOptions || [];
  if (typeof packOptions === 'string') {
    try {
      packOptions = JSON.parse(packOptions);
    } catch {
      packOptions = [];
    }
  }

  const baseSlug = slugify(body.name);
  const existingSlug = await Product.findOne({ slug: baseSlug });
  const uniqueSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const product = await Product.create({
    name: body.name,
    slug: uniqueSlug,
    sku: body.sku || `LPS-${Date.now().toString().slice(-6)}`,
    brand: body.brand,
    category: body.category,
    description: body.description,
    shortDescription: body.shortDescription || '',
    specifications,
    packOptions,
    images,
    regularPrice: Number(body.regularPrice),
    discountedPrice: Number(body.discountedPrice),
    unit: body.unit || 'kg',
    unitValue: Number(body.unitValue || 1),
    unitLabel: body.unitLabel || `${body.unitValue || 1} ${body.unit || 'kg'}`,
    isLooseItem: body.isLooseItem === true || body.isLooseItem === 'true',
    stock: Number(body.stock || 0),
    lowStockThreshold: Number(body.lowStockThreshold || 10),
    isActive: body.isActive !== undefined ? body.isActive === true || body.isActive === 'true' : true,
    isFeatured: body.isFeatured === true || body.isFeatured === 'true',
    isBestSeller: body.isBestSeller === true || body.isBestSeller === 'true',
    isDailyDeal: body.isDailyDeal === true || body.isDailyDeal === 'true',
    tags: Array.isArray(body.tags)
      ? body.tags
      : typeof body.tags === 'string'
      ? body.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [],
  });

  await Inventory.create({
    product: product._id,
    changeType: 'initial',
    quantityChange: product.stock,
    previousStock: 0,
    newStock: product.stock,
    note: 'Initial product creation',
    updatedBy: req.user._id,
  });

  const populated = await Product.findById(product._id).populate('category', 'name slug');
  return sendResponse(res, 201, populated, 'Product created successfully');
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found.', 404);

  const body = req.body;
  const previousStock = product.stock;

  if (body.name && body.name !== product.name) {
    product.name = body.name;
    product.slug = `${slugify(body.name)}-${String(product._id).slice(-4)}`;
  }

  const fields = [
    'brand',
    'category',
    'description',
    'shortDescription',
    'unit',
    'unitLabel',
    'sku',
  ];
  fields.forEach((f) => {
    if (body[f] !== undefined) product[f] = body[f];
  });

  if (body.regularPrice !== undefined) product.regularPrice = Number(body.regularPrice);
  if (body.discountedPrice !== undefined) product.discountedPrice = Number(body.discountedPrice);
  if (body.unitValue !== undefined) product.unitValue = Number(body.unitValue);
  if (body.stock !== undefined) product.stock = Number(body.stock);
  if (body.lowStockThreshold !== undefined) product.lowStockThreshold = Number(body.lowStockThreshold);

  ['isLooseItem', 'isActive', 'isFeatured', 'isBestSeller', 'isDailyDeal'].forEach((flag) => {
    if (body[flag] !== undefined) {
      product[flag] = body[flag] === true || body[flag] === 'true';
    }
  });

  if (body.specifications !== undefined) {
    product.specifications =
      typeof body.specifications === 'string'
        ? JSON.parse(body.specifications)
        : body.specifications;
  }

  if (body.packOptions !== undefined) {
    product.packOptions =
      typeof body.packOptions === 'string' ? JSON.parse(body.packOptions) : body.packOptions;
  }

  if (body.tags !== undefined) {
    product.tags = Array.isArray(body.tags)
      ? body.tags
      : body.tags.split(',').map((t) => t.trim()).filter(Boolean);
  }

  if (body.images !== undefined) {
    product.images = Array.isArray(body.images)
      ? body.images
      : typeof body.images === 'string'
      ? body.images.split(',').map((s) => s.trim()).filter(Boolean)
      : product.images;
  }

  if (req.files && req.files.length > 0) {
    const uploaded = await Promise.all(
      req.files.map((file) => uploadFileToStorage(file, 'low-price-store/products'))
    );
    product.images = [...product.images, ...uploaded];
  }

  await product.save();

  if (product.stock !== previousStock) {
    await Inventory.create({
      product: product._id,
      changeType: 'adjustment',
      quantityChange: product.stock - previousStock,
      previousStock,
      newStock: product.stock,
      note: 'Updated via product edit',
      updatedBy: req.user._id,
    });
  }

  const populated = await Product.findById(product._id).populate('category', 'name slug');
  return sendResponse(res, 200, populated, 'Product updated successfully');
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found.', 404);
  await product.deleteOne();
  return sendResponse(res, 200, null, 'Product deleted successfully');
});
