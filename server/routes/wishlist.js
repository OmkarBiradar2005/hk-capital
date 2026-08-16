const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const { sendSuccess, sendError } = require('../utils/response');

// GET /api/wishlist - get current user's wishlist
router.get('/', protect, async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
      path: 'products.product',
      select: 'name slug images price originalPrice discount brand rating reviewCount totalStock isActive',
    });
    if (!wishlist) wishlist = { products: [] };
    sendSuccess(res, 200, 'Wishlist retrieved', { wishlist });
  } catch (error) {
    next(error);
  }
});

// POST /api/wishlist - add a product to wishlist
router.post('/', protect, async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) return sendError(res, 400, 'Product ID is required');

    const product = await Product.findById(productId).select('name slug images price originalPrice brand isActive');
    if (!product || !product.isActive) return sendError(res, 404, 'Product not found');

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) wishlist = new Wishlist({ user: req.user._id, products: [] });

    const exists = wishlist.products.some((p) => p.product.toString() === productId);
    if (exists) return sendError(res, 400, 'Product already in wishlist');

    wishlist.products.push({ product: productId });
    await wishlist.save();

    await wishlist.populate({ path: 'products.product', select: 'name slug images price originalPrice discount brand rating reviewCount totalStock isActive' });
    sendSuccess(res, 200, 'Added to wishlist', { wishlist });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/wishlist/:productId - remove product from wishlist
router.delete('/:productId', protect, async (req, res, next) => {
  try {
    const { productId } = req.params;
    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) return sendError(res, 404, 'Wishlist not found');

    wishlist.products = wishlist.products.filter((p) => p.product.toString() !== productId);
    await wishlist.save();
    await wishlist.populate({ path: 'products.product', select: 'name slug images price originalPrice discount brand rating reviewCount totalStock isActive' });
    sendSuccess(res, 200, 'Removed from wishlist', { wishlist });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
