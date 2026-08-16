const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const { sendSuccess, sendError } = require('../utils/response');
const slugify = require('slugify');

// GET /api/products — public product listing with search/filter/sort/pagination
router.get('/', async (req, res, next) => {
  try {
    const {
      search,
      category,
      gender,
      productType,
      minPrice,
      maxPrice,
      colors,
      sizes,
      brand,
      rating,
      inStock,
      isNewArrival,
      isBestSeller,
      isFeatured,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { isActive: true };

    // Text search (uses MongoDB text index)
    if (search) filter.$text = { $search: search };
    if (category) filter.category = category;
    if (gender) filter.gender = gender;
    if (productType) filter.productType = productType;
    if (brand) filter.brand = { $regex: brand, $options: 'i' };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (colors) {
      const colorList = colors.split(',');
      filter.colors = { $in: colorList };
    }
    if (sizes) {
      const sizeList = sizes.split(',');
      filter.sizes = { $in: sizeList };
    }
    if (rating) filter.rating = { $gte: Number(rating) };
    if (inStock === 'true') filter.totalStock = { $gt: 0 };
    if (isNewArrival === 'true') filter.isNewArrival = true;
    if (isBestSeller === 'true') filter.isBestSeller = true;
    if (isFeatured === 'true') filter.isFeatured = true;

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      rating: { rating: -1 },
      bestselling: { salesCount: -1 },
      ...(search ? { relevance: { score: { $meta: 'textScore' } } } : {}),
    };
    const sortQuery = sortOptions[sort] || { createdAt: -1 };

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(48, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortQuery)
        .skip(skip)
        .limit(limitNum)
        .select('-variants'), // exclude variants from list view for performance
      Product.countDocuments(filter),
    ]);

    sendSuccess(res, 200, 'Products retrieved', {
      products,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/products/:slug — single product by slug (public)
router.get('/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate(
      'category',
      'name slug gender'
    );
    if (!product) return sendError(res, 404, 'Product not found');
    sendSuccess(res, 200, 'Product retrieved', { product });
  } catch (error) {
    next(error);
  }
});

// POST /api/products — create product (admin)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { name, ...rest } = req.body;
    const slug = slugify(name, { lower: true, strict: true });

    // Ensure unique slug
    let finalSlug = slug;
    let counter = 1;
    while (await Product.findOne({ slug: finalSlug })) {
      finalSlug = `${slug}-${counter++}`;
    }

    const product = await Product.create({ name, slug: finalSlug, ...rest });
    sendSuccess(res, 201, 'Product created', { product });
  } catch (error) {
    next(error);
  }
});

// PUT /api/products/:id — update product (admin)
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const { name, ...rest } = req.body;
    const updates = { ...rest };
    if (name) {
      updates.name = name;
      // Don't auto-update slug on edit to preserve existing URLs
    }
    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('category', 'name slug');
    if (!product) return sendError(res, 404, 'Product not found');
    sendSuccess(res, 200, 'Product updated', { product });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/products/:id — delete product (admin)
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return sendError(res, 404, 'Product not found');
    sendSuccess(res, 200, 'Product deleted');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
