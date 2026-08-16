const mongoose = require('mongoose');

// Each image stored as { url, publicId, isPrimary, sortOrder }
const productImageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  isPrimary: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 },
});

// Each variant: specific color + size combination with its own stock
const variantSchema = new mongoose.Schema({
  color: { type: String, required: true },
  colorHex: { type: String, default: '' }, // e.g. "#000000"
  size: { type: String, required: true },
  stock: { type: Number, required: true, min: 0, default: 0 },
  sku: { type: String, default: '' },
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: [true, 'Description is required'] },
    shortDescription: { type: String, default: '' },
    brand: { type: String, default: 'HK Capital' },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    gender: {
      type: String,
      enum: ['men', 'women', 'unisex'],
      required: [true, 'Gender is required'],
    },
    productType: {
      type: String,
      enum: ['clothing', 'shoes', 'accessories'],
      required: [true, 'Product type is required'],
    },
    sku: { type: String, unique: true, sparse: true },

    // Pricing
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    originalPrice: { type: Number, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 },

    // Images — stored as Cloudinary URLs
    images: [productImageSchema],

    // Available colors for this product
    colors: [{ type: String }],

    // Available sizes for this product (product-specific, not global)
    sizes: [{ type: String }],

    // Variants — each color+size combo with its own stock
    variants: [variantSchema],

    // Aggregate stock (computed or manually set)
    totalStock: { type: Number, default: 0, min: 0 },

    // Ratings
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },

    // Merchandising flags
    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    // Stats for ordering/ranking
    salesCount: { type: Number, default: 0 },

    // Delivery and return info
    deliveryInfo: { type: String, default: '3-7 business days' },
    returnInfo: { type: String, default: '7-day easy returns' },

    // SEO
    metaTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },

    tags: [{ type: String }],
  },
  { timestamps: true }
);

// Indexes for search and filtering performance
productSchema.index({ category: 1 });
productSchema.index({ gender: 1 });
productSchema.index({ price: 1 });
productSchema.index({ rating: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isNewArrival: 1 });
productSchema.index({ isBestSeller: 1 });
productSchema.index({ name: 'text', brand: 'text', description: 'text', tags: 'text' });

// Compute discount before save if originalPrice is set
productSchema.pre('save', function (next) {
  if (this.originalPrice && this.originalPrice > this.price) {
    this.discount = Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  // Compute total stock from variants
  if (this.variants && this.variants.length > 0) {
    this.totalStock = this.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
