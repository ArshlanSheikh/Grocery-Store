import Category from './category.model.js';
import Product from '../products/product.model.js';
import { AppError } from '../../shared/utils/appError.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendResponse } from '../../shared/utils/apiResponse.js';
import { slugify } from '../../shared/utils/slugify.js';
import { uploadFileToStorage } from '../../shared/middleware/upload.middleware.js';

export const listCategories = asyncHandler(async (req, res) => {
  const includeHidden = req.query.all === 'true' && req.user?.role === 'admin';
  const filter = includeHidden ? {} : { isVisible: true };

  const categories = await Category.find(filter)
    .sort({ displayOrder: 1, name: 1 })
    .lean();

  const counts = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const enriched = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(String(cat._id)) || 0,
  }));

  return sendResponse(res, 200, enriched, 'Categories retrieved');
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, icon, bgColor, isVisible, displayOrder, image } = req.body;
  if (!name) throw new AppError('Category name is required.', 400);

  let imageUrl = image || '';
  if (req.file) {
    imageUrl = await uploadFileToStorage(req.file, 'low-price-store/categories');
  }

  const category = await Category.create({
    name: name.trim(),
    slug: slugify(name),
    description: description || '',
    icon: icon || 'ShoppingBasket',
    bgColor: bgColor || '#F0FDF4',
    image: imageUrl,
    isVisible: isVisible !== undefined ? isVisible === true || isVisible === 'true' : true,
    displayOrder: Number(displayOrder || 0),
  });

  return sendResponse(res, 201, category, 'Category created successfully');
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found.', 404);

  const { name, description, icon, bgColor, isVisible, displayOrder, image } = req.body;
  if (name) {
    category.name = name.trim();
    category.slug = slugify(name);
  }
  if (description !== undefined) category.description = description;
  if (icon !== undefined) category.icon = icon;
  if (bgColor !== undefined) category.bgColor = bgColor;
  if (isVisible !== undefined) category.isVisible = isVisible === true || isVisible === 'true';
  if (displayOrder !== undefined) category.displayOrder = Number(displayOrder);
  if (image !== undefined) category.image = image;

  if (req.file) {
    category.image = await uploadFileToStorage(req.file, 'low-price-store/categories');
  }

  await category.save();
  return sendResponse(res, 200, category, 'Category updated successfully');
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found.', 404);

  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    throw new AppError(
      `Cannot delete category with ${productCount} assigned products. Reassign products first.`,
      400
    );
  }

  await category.deleteOne();
  return sendResponse(res, 200, null, 'Category deleted successfully');
});
