import mongoose from 'mongoose';

const specificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const packOptionSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    unitValue: { type: Number, required: true },
    unit: { type: String, required: true },
    regularPrice: { type: Number, required: true, min: 0 },
    discountedPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
      index: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      default: '',
    },
    specifications: [specificationSchema],
    images: {
      type: [String],
      default: [],
    },
    regularPrice: {
      type: Number,
      required: [true, 'Regular price is required'],
      min: 0,
    },
    discountedPrice: {
      type: Number,
      required: [true, 'Discounted price is required'],
      min: 0,
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 99,
    },
    unit: {
      type: String,
      enum: ['kg', 'g', 'litre', 'ml', 'piece', 'packet'],
      required: true,
      default: 'kg',
    },
    unitValue: {
      type: Number,
      required: true,
      default: 1,
      min: 0.01,
    },
    unitLabel: {
      type: String,
      trim: true,
      default: '1 kg',
    },
    packOptions: [packOptionSchema],
    isLooseItem: {
      type: Boolean,
      default: false,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      index: true,
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
      index: true,
    },
    isDailyDeal: {
      type: Boolean,
      default: false,
      index: true,
    },
    soldCount: {
      type: Number,
      default: 0,
      index: true,
    },
    ratingsAverage: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    ratingsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    tags: [{ type: String, trim: true, lowercase: true }],
  },
  { timestamps: true }
);

productSchema.pre('save', function (next) {
  if (this.regularPrice > 0 && this.discountedPrice <= this.regularPrice) {
    this.discountPercent = Math.round(
      ((this.regularPrice - this.discountedPrice) / this.regularPrice) * 100
    );
  } else {
    this.discountPercent = 0;
  }
  if (!this.unitLabel) {
    this.unitLabel = `${this.unitValue} ${this.unit}`;
  }
  next();
});

productSchema.index({ name: 'text', brand: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, isActive: 1, discountedPrice: 1 });
productSchema.index({ createdAt: -1 });

const Product = mongoose.model('Product', productSchema);
export default Product;
