const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    // There will only ever be one settings document
    singleton: { type: Boolean, default: true, unique: true },

    businessName: { type: String, default: 'HK Capital Premium Clothing' },
    tagline: { type: String, default: 'Style That Defines You' },
    whatsappNumber: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    pincode: { type: String, default: '' },
    country: { type: String, default: 'India' },

    instagramUrl: { type: String, default: '' },
    facebookUrl: { type: String, default: '' },
    twitterUrl: { type: String, default: '' },
    youtubeUrl: { type: String, default: '' },
    googleMapsUrl: { type: String, default: '' },

    // Shipping/business settings
    freeShippingThreshold: { type: Number, default: 999 },
    lowStockThreshold: { type: Number, default: 5 },

    // Promotional banner
    heroBannerTitle: { type: String, default: 'Style That Defines You' },
    heroBannerSubtitle: {
      type: String,
      default: 'Discover the latest fashion for men and women.',
    },

    // Announcements
    announcementBar: { type: String, default: 'Free shipping on orders above ₹999' },
    showAnnouncementBar: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
