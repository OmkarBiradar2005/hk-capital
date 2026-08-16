const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const { protect, adminOnly } = require('../middleware/auth');
const { sendSuccess, sendError } = require('../utils/response');
const slugify = require('slugify');

// GET /api/categories — all active categories (public)
router.get('/', async (req, res, next) => {
  try {
    const { gender, parent, all } = req.query;
    const filter = {};
    if (!all) filter.isActive = true;
    if (gender) filter.gender = gender;
    if (parent !== undefined) filter.parent = parent === 'null' ? null : parent;

    const categories = await Category.find(filter)
      .populate('parent', 'name slug')
      .sort({ sortOrder: 1, name: 1 });
    sendSuccess(res, 200, 'Categories retrieved', { categories });
  } catch (error) {
    next(error);
  }
});

// GET /api/categories/:slug — single category by slug (public)
router.get('/:slug', async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug }).populate('parent', 'name slug');
    if (!category) return sendError(res, 404, 'Category not found');
    sendSuccess(res, 200, 'Category retrieved', { category });
  } catch (error) {
    next(error);
  }
});

// POST /api/categories — create category (admin)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { name, description, gender, parent, sortOrder } = req.body;
    const slug = slugify(name, { lower: true, strict: true });
    const existing = await Category.findOne({ slug });
    if (existing) return sendError(res, 409, 'A category with this name already exists');

    const category = await Category.create({ name, slug, description, gender, parent, sortOrder });
    sendSuccess(res, 201, 'Category created', { category });
  } catch (error) {
    next(error);
  }
});

// PUT /api/categories/:id — update category (admin)
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const { name, description, gender, parent, isActive, sortOrder, image, imagePublicId } = req.body;
    const updates = { description, gender, parent, isActive, sortOrder, image, imagePublicId };
    if (name) {
      updates.name = name;
      updates.slug = slugify(name, { lower: true, strict: true });
    }
    const category = await Category.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!category) return sendError(res, 404, 'Category not found');
    sendSuccess(res, 200, 'Category updated', { category });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/categories/:id — delete category (admin)
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return sendError(res, 404, 'Category not found');
    sendSuccess(res, 200, 'Category deleted');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
