const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const { sendSuccess, sendError } = require('../utils/response');

// All cart routes require authentication
// Guest cart is handled entirely on the frontend via localStorage

// GET /api/cart — get user's cart
router.get('/', protect, async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate(
      'items.product',
      'name slug images price originalPrice brand isActive totalStock'
    );
    if (!cart) cart = { items: [], total: 0 };
    sendSuccess(res, 200, 'Cart retrieved', { cart });
  } catch (error) {
    next(error);
  }
});

// POST /api/cart — add item to cart
router.post('/', protect, async (req, res, next) => {
  try {
    const { productId, color, size, quantity = 1 } = req.body;
    if (!productId || !color || !size) {
      return sendError(res, 400, 'Product, color, and size are required');
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) return sendError(res, 404, 'Product not found');

    // Check stock for this variant
    const variant = product.variants.find((v) => v.color === color && v.size === size);
    const availableStock = variant ? variant.stock : product.totalStock;
    if (availableStock < quantity) {
      return sendError(res, 400, `Only ${availableStock} items available in this variant`);
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const existingIdx = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        item.color === color &&
        item.size === size
    );

    if (existingIdx > -1) {
      // Ensure we don't exceed available stock when incrementing an existing item
      const existingQty = cart.items[existingIdx].quantity || 0;
      const newQty = existingQty + quantity;
      if (newQty > availableStock) {
        return sendError(res, 400, `Only ${availableStock} items available in this variant`);
      }
      cart.items[existingIdx].quantity = newQty;
    } else {
      const primaryImage = product.images.find((img) => img.isPrimary) || product.images[0];
      cart.items.push({
        product: productId,
        name: product.name,
        image: primaryImage ? primaryImage.url : '',
        price: product.price,
        originalPrice: product.originalPrice,
        brand: product.brand,
        slug: product.slug,
        color,
        size,
        quantity,
        maxStock: availableStock,
      });
    }

    await cart.save();
    sendSuccess(res, 200, 'Added to cart', { cart });
  } catch (error) {
    next(error);
  }
});

// PUT /api/cart/:itemId — update item quantity
router.put('/:itemId', protect, async (req, res, next) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) return sendError(res, 400, 'Quantity must be at least 1');

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return sendError(res, 404, 'Cart not found');

    const item = cart.items.id(req.params.itemId);
    if (!item) return sendError(res, 404, 'Item not found in cart');

    // Verify stock for this item's variant
    const product = await Product.findById(item.product);
    if (!product) return sendError(res, 404, 'Product not found');

    const variant = product.variants.find((v) => v.color === item.color && v.size === item.size);
    const availableStock = variant ? variant.stock : product.totalStock;
    if (quantity > availableStock) {
      return sendError(res, 400, `Only ${availableStock} items available in this variant`);
    }

    item.quantity = quantity;
    await cart.save();
    sendSuccess(res, 200, 'Cart updated', { cart });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/cart/:itemId — remove item from cart
router.delete('/:itemId', protect, async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return sendError(res, 404, 'Cart not found');
    cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);
    await cart.save();
    sendSuccess(res, 200, 'Item removed from cart', { cart });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/cart — clear entire cart
router.delete('/', protect, async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    sendSuccess(res, 200, 'Cart cleared');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
