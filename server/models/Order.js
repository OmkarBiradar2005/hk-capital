const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: { type: String, required: true },
  image: String,
  brand: String,
  slug: String,
  price: { type: Number, required: true },
  originalPrice: Number,
  color: String,
  size: String,
  quantity: { type: Number, required: true, min: 1 },
});

const shippingAddressSchema = new mongoose.Schema({
  fullName: String,
  phone: String,
  address: String,
  apartment: String,
  city: String,
  state: String,
  pincode: String,
  country: { type: String, default: 'India' },
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    customerName: String,
    customerEmail: String,
    customerPhone: String,

    items: [orderItemSchema],

    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    couponCode: String,
    shipping: { type: Number, default: 0 },
    total: { type: Number, required: true },

    shippingAddress: shippingAddressSchema,

    // paymentMethod: 'whatsapp' for initial version; later: 'razorpay', 'stripe', 'cod', 'upi'
    paymentMethod: {
      type: String,
      enum: ['whatsapp', 'razorpay', 'stripe', 'cod', 'upi', 'card', 'netbanking'],
      default: 'whatsapp',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentId: String, // For future payment gateway reference

    // Order lifecycle status
    orderStatus: {
      type: String,
      enum: [
        'new',
        'contacted',
        'confirmed',
        'completed',
        'processing',
        'ready',
        'shipped',
        'delivered',
        'cancelled',
        'returned',
      ],
      default: 'new',
    },

    notes: String,
    adminNotes: String,
    trackingNumber: String,
    deliveryDate: Date,
  },
  { timestamps: true }
);

// Auto-generate order number before saving
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `HK-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

orderSchema.index({ customer: 1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
