const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const { sendSuccess, sendError } = require('../utils/response');

// POST /api/orders — create order record (admin creates after WhatsApp confirmation)
router.post('/', protect, async (req, res, next) => {
  try {
    const { items, subtotal, total, shippingAddress, paymentMethod = 'whatsapp', notes } = req.body;
    if (!items || items.length === 0) return sendError(res, 400, 'Order items are required');

    const order = await Order.create({
      customer: req.user._id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      customerPhone: req.user.phone,
      items,
      subtotal,
      total,
      shippingAddress,
      paymentMethod,
      notes,
    });
    sendSuccess(res, 201, 'Order created', { order });
  } catch (error) {
    next(error);
  }
});

// POST /api/orders/inquiry — create an order inquiry before opening WhatsApp (optional auth)
router.post('/inquiry', optionalAuth, async (req, res, next) => {
  try {
    const { items, subtotal, total, shippingAddress, notes } = req.body;
    if (!items || items.length === 0) return sendError(res, 400, 'Order items are required');

    const orderData = {
      items,
      subtotal: subtotal || 0,
      total: total || subtotal || 0,
      shippingAddress: shippingAddress || {},
      paymentMethod: 'whatsapp',
      paymentStatus: 'pending',
      orderStatus: 'new',
      notes,
    };

    if (req.user) {
      orderData.customer = req.user._id;
      orderData.customerName = req.user.name;
      orderData.customerEmail = req.user.email;
      orderData.customerPhone = req.user.phone;
    } else if (req.body.customerName || req.body.customerPhone || req.body.customerEmail) {
      orderData.customerName = req.body.customerName;
      orderData.customerPhone = req.body.customerPhone;
      orderData.customerEmail = req.body.customerEmail;
    }

    const order = await Order.create(orderData);
    sendSuccess(res, 201, 'Order inquiry created', { order });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/my — get current user's orders
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.product', 'name slug images');
    sendSuccess(res, 200, 'Orders retrieved', { orders });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders — all orders (admin)
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.orderStatus = status;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('customer', 'name email phone'),
      Order.countDocuments(filter),
    ]);
    sendSuccess(res, 200, 'Orders retrieved', { orders, pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/:id — get single order
router.get('/:id', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('customer', 'name email phone');
    if (!order) return sendError(res, 404, 'Order not found');
    // Customers can only see their own orders
    if (req.user.role !== 'admin' && order.customer?._id.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Access denied');
    }
    sendSuccess(res, 200, 'Order retrieved', { order });
  } catch (error) {
    next(error);
  }
});

// PUT /api/orders/:id/status — update order status (admin)
router.put('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const { orderStatus, adminNotes, trackingNumber } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus, adminNotes, trackingNumber },
      { new: true }
    );
    if (!order) return sendError(res, 404, 'Order not found');
    sendSuccess(res, 200, 'Order status updated', { order });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
