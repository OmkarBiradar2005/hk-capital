const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const { protect, adminOnly } = require('../middleware/auth');
const { sendSuccess, sendError } = require('../utils/response');

// GET /api/settings — get public site settings (no secrets)
router.get('/', async (req, res, next) => {
  try {
    let settings = await Settings.findOne({ singleton: true });
    if (!settings) {
      // Create default settings on first access
      settings = await Settings.create({ singleton: true });
    }
    // Only expose safe fields to public
    const publicSettings = {
      businessName: settings.businessName,
      tagline: settings.tagline,
      whatsappNumber: settings.whatsappNumber,
      phone: settings.phone,
      email: settings.email,
      address: settings.address,
      city: settings.city,
      state: settings.state,
      pincode: settings.pincode,
      country: settings.country,
      instagramUrl: settings.instagramUrl,
      facebookUrl: settings.facebookUrl,
      twitterUrl: settings.twitterUrl,
      youtubeUrl: settings.youtubeUrl,
      googleMapsUrl: settings.googleMapsUrl,
      freeShippingThreshold: settings.freeShippingThreshold,
      heroBannerTitle: settings.heroBannerTitle,
      heroBannerSubtitle: settings.heroBannerSubtitle,
      announcementBar: settings.announcementBar,
      showAnnouncementBar: settings.showAnnouncementBar,
    };
    sendSuccess(res, 200, 'Settings retrieved', { settings: publicSettings });
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings — update settings (admin only)
router.put('/', protect, adminOnly, async (req, res, next) => {
  try {
    const settings = await Settings.findOneAndUpdate(
      { singleton: true },
      { $set: req.body },
      { new: true, upsert: true, runValidators: true }
    );
    sendSuccess(res, 200, 'Settings updated', { settings });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
