const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { sendSuccess, sendError } = require('../utils/response');
const AppError = require('../utils/AppError');

// Generate JWT token
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

// POST /api/auth/register
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 400, errors.array()[0].msg);
      }
      const { name, email, password, phone } = req.body;
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists) return sendError(res, 409, 'An account with this email already exists');

      const user = await User.create({ name, email, phone, password });
      const token = generateToken(user._id);

      sendSuccess(res, 201, 'Account created successfully', {
        token,
        user: { _id: user._id, name: user.name, email: user.email, role: user.role },
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return sendError(res, 400, errors.array()[0].msg);

      const { email, password } = req.body;
      const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

      if (!user || !(await user.comparePassword(password))) {
        return sendError(res, 401, 'Invalid email or password');
      }
      if (!user.isActive) return sendError(res, 403, 'Your account has been deactivated');

      const token = generateToken(user._id);
      sendSuccess(res, 200, 'Login successful', {
        token,
        user: { _id: user._id, name: user.name, email: user.email, role: user.role },
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/auth/me — get current user
router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    sendSuccess(res, 200, 'User retrieved', { user });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
