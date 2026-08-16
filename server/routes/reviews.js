const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const { protect, adminOnly } = require('../middleware/auth');
const { sendSuccess, sendError } = require('../utils/response');

// GET /api/reviews?product=:productId — get approved reviews for a product
router.get('/', async (req, res, next) => {
  try {
    const { product, page = 1, limit = 10 } = req.query;
    if (!product) return sendError(res, 400, 'Product ID is required');
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [reviews, total] = await Promise.all([
      Review.find({ product, isApproved: true })
        .populate('user', 'name profileImage')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Review.countDocuments({ product, isApproved: true }),
    ]);
    sendSuccess(res, 200, 'Reviews retrieved', {
      reviews,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/reviews — create review (authenticated)
router.post('/', protect, async (req, res, next) => {
  try {
    const { product, rating, title, comment } = req.body;
    if (!product || !rating || !comment) return sendError(res, 400, 'Product, rating, and comment required');
    const existing = await Review.findOne({ product, user: req.user._id });
    if (existing) return sendError(res, 409, 'You have already reviewed this product');

    const review = await Review.create({
      product,
      user: req.user._id,
      rating,
      title,
      comment,
      isApproved: false, // Requires admin approval
    });
    sendSuccess(res, 201, 'Review submitted. It will be visible after admin approval.', { review });
  } catch (error) {
    next(error);
  }
});

// PUT /api/reviews/:id/approve — approve review (admin)
router.put('/:id/approve', protect, adminOnly, async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    if (!review) return sendError(res, 404, 'Review not found');
    await Review.calcAverageRating(review.product);
    sendSuccess(res, 200, 'Review approved', { review });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/reviews/:id — delete review (admin or owner)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return sendError(res, 404, 'Review not found');
    if (req.user.role !== 'admin' && review.user.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Access denied');
    }
    await review.remove();
    sendSuccess(res, 200, 'Review deleted');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
