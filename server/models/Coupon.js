const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: '' },
    type: { type: String, enum: ['percentage', 'fixed'], required: true },
    value: { type: Number, required: true, min: 0 },
    minOrder: { type: Number, default: 0 },
    maxDiscount: { type: Number, default: null }, // Cap for percentage discounts
    startDate: { type: Date, default: Date.now },
    expiryDate: { type: Date, required: true },
    usageLimit: { type: Number, default: null }, // null = unlimited
    usedCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

couponSchema.methods.isValid = function (orderTotal) {
  const now = new Date();
  if (!this.isActive) return { valid: false, reason: 'Coupon is inactive' };
  if (now < this.startDate) return { valid: false, reason: 'Coupon is not yet active' };
  if (now > this.expiryDate) return { valid: false, reason: 'Coupon has expired' };
  if (this.usageLimit !== null && this.usedCount >= this.usageLimit)
    return { valid: false, reason: 'Coupon usage limit reached' };
  if (orderTotal < this.minOrder)
    return { valid: false, reason: `Minimum order of ₹${this.minOrder} required` };
  return { valid: true };
};

couponSchema.methods.calculateDiscount = function (orderTotal) {
  if (this.type === 'fixed') return Math.min(this.value, orderTotal);
  const discount = (orderTotal * this.value) / 100;
  return this.maxDiscount ? Math.min(discount, this.maxDiscount) : discount;
};

module.exports = mongoose.model('Coupon', couponSchema);
