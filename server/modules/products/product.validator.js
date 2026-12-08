import { body } from 'express-validator';

export const productValidator = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('brand').trim().notEmpty().withMessage('Brand is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('regularPrice').isFloat({ min: 0 }).withMessage('Regular price must be a non-negative number'),
  body('discountedPrice').isFloat({ min: 0 }).withMessage('Discounted price must be a non-negative number'),
  body('stock').isFloat({ min: 0 }).withMessage('Stock must be non-negative'),
];
