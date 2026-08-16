const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');
const { protect, adminOnly } = require('../middleware/auth');
const { sendSuccess, sendError } = require('../utils/response');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// GET /api/admin/dashboard — stats
router.get('/dashboard', async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalCustomers,
      totalOrders,
      pendingOrders,
      confirmedOrders,
      newOrders,
      lowStockProducts,
      outOfStockProducts,
      recentOrders,
      recentProducts,
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'customer' }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'new' }),
      Order.countDocuments({ orderStatus: 'confirmed' }),
      Order.countDocuments({ orderStatus: 'new', createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }),
      Product.countDocuments({ totalStock: { $gt: 0, $lte: 5 } }),
      Product.countDocuments({ totalStock: 0 }),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('customer', 'name email'),
      Product.find({ isActive: true }).sort({ createdAt: -1 }).limit(5).select('name price totalStock images'),
    ]);

    // Calculate total revenue from all orders
    const revenueAgg = await Order.aggregate([
      { $group: { _id: null, totalRevenue: { $sum: '$total' } } },
    ]);
    const totalRevenue = (revenueAgg[0] && revenueAgg[0].totalRevenue) || 0;

    sendSuccess(res, 200, 'Dashboard data retrieved', {
      stats: {
        totalProducts,
        totalCustomers,
        totalOrders,
        pendingOrders,
        confirmedOrders,
        newOrders,
        lowStockProducts,
        outOfStockProducts,
        totalRevenue,
      },
      recentOrders,
      recentProducts,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/customers — all customers
router.get('/customers', async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20, isActive } = req.query;
    const filter = { role: 'customer' };
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [customers, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)).select('-password'),
      User.countDocuments(filter),
    ]);
    sendSuccess(res, 200, 'Customers retrieved', {
      customers,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/admin/customers/:id/toggle — activate/deactivate customer
router.put('/customers/:id/toggle', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return sendError(res, 404, 'Customer not found');
    if (user.role === 'admin') return sendError(res, 403, 'Cannot modify admin accounts');
    user.isActive = !user.isActive;
    await user.save();
    sendSuccess(res, 200, `Customer ${user.isActive ? 'activated' : 'deactivated'}`, { user });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/reviews — all reviews pending approval
router.get('/reviews', async (req, res, next) => {
  try {
    const { approved, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (approved !== undefined) filter.isApproved = approved === 'true';
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('user', 'name email')
        .populate('product', 'name slug'),
      Review.countDocuments(filter),
    ]);
    sendSuccess(res, 200, 'Reviews retrieved', {
      reviews,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/inventory — low stock and out of stock
router.get('/inventory', async (req, res, next) => {
  try {
    const { status } = req.query;
    let filter = { isActive: true };
    if (status === 'out') filter.totalStock = 0;
    else if (status === 'low') filter.totalStock = { $gt: 0, $lte: 5 };
    else filter.totalStock = { $lte: 5 }; // default: low + out

    const products = await Product.find(filter)
      .populate('category', 'name')
      .select('name brand totalStock variants images category')
      .sort({ totalStock: 1 });
    sendSuccess(res, 200, 'Inventory retrieved', { products });
  } catch (error) {
    next(error);
  }
});

// Image upload (admin) - multipart form field 'image'
// Support Cloudinary when configured, otherwise fall back to local disk storage for development
const fs = require('fs');
const path = require('path');

let parser;
const useCloudinary = process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET && process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloudinary_cloud_name';
if (useCloudinary) {
  const storage = new CloudinaryStorage({ cloudinary, params: { folder: 'hk_products', allowed_formats: ['jpg', 'png', 'webp', 'jpeg'] } });
  parser = multer({ storage });
} else {
  // local uploads
  const uploadDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
  const diskStorage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
      const ext = path.extname(file.originalname);
      const base = path.basename(file.originalname, ext).replace(/[^a-z0-9-_]/gi, '_');
      cb(null, `${Date.now()}-${base}${ext}`);
    },
  });
  parser = multer({ storage: diskStorage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const mimetype = allowed.test(file.mimetype);
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && ext) return cb(null, true);
    cb(new Error('Only images are allowed (jpg, jpeg, png, webp)'));
  } });
}

router.post('/upload', parser.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      const ct = req.headers['content-type'] || '';
      return sendError(res, 400, `No image uploaded. Expected multipart/form-data with field name 'image'. Content-Type: ${ct}`);
    }
    // File metadata differs depending on storage
    if (useCloudinary) {
      const result = req.file;
      const image = {
        url: result.path || result.secure_url || '',
        publicId: result.filename || result.public_id || '',
        isPrimary: false,
        sortOrder: 0,
      };
      return sendSuccess(res, 201, 'Image uploaded', { image });
    }

    // Local file
    const file = req.file;
    const relPath = `/uploads/${file.filename}`;
    const image = {
      url: relPath,
      publicId: file.filename,
      isPrimary: false,
      sortOrder: 0,
    };
    sendSuccess(res, 201, 'Image uploaded (local)', { image });
  } catch (error) {
    // Provide clearer error messages for upload failures
    if (!useCloudinary && error.message && error.message.includes('Only images')) {
      return sendError(res, 400, error.message);
    }
    if (useCloudinary && (!process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_API_KEY.startsWith('your_'))) {
      return sendError(res, 500, 'Cloudinary not configured for uploads in this environment');
    }
    next(error);
  }
});

// DELETE /api/admin/upload/:publicId - delete uploaded file (local or Cloudinary)
router.delete('/upload/:publicId', async (req, res, next) => {
  try {
    const { publicId } = req.params;
    if (!publicId) return sendError(res, 400, 'Missing publicId');

    if (useCloudinary) {
      await cloudinary.uploader.destroy(publicId);
      return sendSuccess(res, 200, 'Image deleted from Cloudinary');
    }

    // local delete
    const filePath = path.join(__dirname, '..', 'uploads', publicId);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return sendSuccess(res, 200, 'Image deleted from server');
    }
    return sendError(res, 404, 'File not found');
  } catch (error) {
    next(error);
  }
});

// DELETE /api/admin/product/:productId/image/:publicId - delete image file and remove from product.images
router.delete('/product/:productId/image/:publicId', async (req, res, next) => {
  try {
    const { productId, publicId } = req.params;
    if (!productId || !publicId) return sendError(res, 400, 'Missing productId or publicId');

    const product = await Product.findById(productId);
    if (!product) return sendError(res, 404, 'Product not found');

    // Find image entry
    const img = (product.images || []).find((i) => i.publicId === publicId || i.publicId === String(publicId));
    if (!img) return sendError(res, 404, 'Image not found on product');

    // Delete storage
    if (useCloudinary) {
      await cloudinary.uploader.destroy(publicId);
    } else {
      const filePath = path.join(__dirname, '..', 'uploads', publicId);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    // Remove from product.images
    product.images = (product.images || []).filter((i) => i.publicId !== publicId && i.publicId !== String(publicId));
    await product.save();

    sendSuccess(res, 200, 'Image removed from product', { images: product.images });
  } catch (error) {
    next(error);
  }
});

// Admin product list with filters/search
router.get('/products', async (req, res, next) => {
  try {
    const { q, sku, brand, gender, category, productType, inStock, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (q) filter.$text = { $search: q };
    if (sku) filter.sku = sku;
    if (brand) filter.brand = { $regex: brand, $options: 'i' };
    if (gender) filter.gender = gender;
    if (category) filter.category = category;
    if (productType) filter.productType = productType;
    if (inStock === 'true') filter.totalStock = { $gt: 0 };

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).select('name brand gender category price discount totalStock isActive isNewArrival isBestSeller isFeatured sku images'),
      Product.countDocuments(filter),
    ]);

    sendSuccess(res, 200, 'Admin products retrieved', { products, pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) } });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/product/:id - get full product for edit
router.get('/product/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) return sendError(res, 404, 'Product not found');
    sendSuccess(res, 200, 'Product retrieved', { product });
  } catch (error) {
    next(error);
  }
});

// Coupon management
router.get('/coupons', async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    sendSuccess(res, 200, 'Coupons retrieved', { coupons });
  } catch (error) { next(error); }
});

router.post('/coupons', async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    sendSuccess(res, 201, 'Coupon created', { coupon });
  } catch (error) { next(error); }
});

router.put('/coupons/:id', async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!coupon) return sendError(res, 404, 'Coupon not found');
    sendSuccess(res, 200, 'Coupon updated', { coupon });
  } catch (error) { next(error); }
});

router.delete('/coupons/:id', async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    sendSuccess(res, 200, 'Coupon deleted');
  } catch (error) { next(error); }
});

module.exports = router;
