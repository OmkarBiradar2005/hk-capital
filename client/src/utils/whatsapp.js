/**
 * Central WhatsApp ordering utility for HK Capital.
 *
 * The WhatsApp number is read from VITE_WHATSAPP_NUMBER env var.
 * Never hardcode this number anywhere else in the application.
 */

import api from '../services/api';
import settingsService from '../services/settings';

let _cachedSettings = null;

const getWhatsAppNumber = async () => {
  // Priority: env var (dev override) > saved settings from API
  const env = import.meta.env.VITE_WHATSAPP_NUMBER;
  if (env) return env;
  try {
    if (!_cachedSettings) _cachedSettings = await settingsService.getSettings();
    return _cachedSettings.whatsappNumber || '919067992759';
  } catch (err) {
    console.debug('Could not load settings for WhatsApp number', err?.message || err);
    return '919067992759';
  }
};

const getSiteUrl = () => {
  return import.meta.env.VITE_SITE_URL || window.location.origin;
};

/**
 * Open WhatsApp with a pre-filled order message for a single product.
 *
 * @param {Object} product - The full product object
 * @param {string} selectedSize - Selected size variant
 * @param {string} selectedColor - Selected color variant
 * @param {number} quantity - Selected quantity
 */
export const openWhatsAppOrder = async (product, selectedSize, selectedColor, quantity = 1) => {
  const waNumber = await getWhatsAppNumber();
  if (!waNumber) {
    console.error('WhatsApp number not configured. Set VITE_WHATSAPP_NUMBER in .env');
    alert('WhatsApp ordering is not configured yet. Please contact us directly.');
    return;
  }

  if (!product) {
    console.error('openWhatsAppOrder: product is required');
    return;
  }

  const productUrl = `${getSiteUrl()}/product/${product.slug}`;
  const price = `₹${product.price.toLocaleString('en-IN')}`;

  let message = `Hello! I am interested in ordering this product from HK Capital.\n\n`;
  message += `📦 *Product Details*\n`;
  message += `━━━━━━━━━━━━━━━━━━━━\n`;
  message += `*Product:* ${product.name}\n`;

  if (product.sku) {
    message += `*Product ID:* ${product.sku}\n`;
  }

  message += `*Price:* ${price}\n`;

  if (selectedSize) {
    message += `*Size:* ${selectedSize}\n`;
  }

  if (selectedColor) {
    message += `*Color:* ${selectedColor}\n`;
  }

  message += `*Quantity:* ${quantity}\n`;

  if (product.brand) {
    message += `*Brand:* ${product.brand}\n`;
  }

  message += `━━━━━━━━━━━━━━━━━━━━\n`;
  message += `🔗 *Product Link:*\n${productUrl}\n\n`;
  message += `Please confirm availability and delivery details. Thank you!`;

  // Create order inquiry before opening WhatsApp (do not block on failure)
  try {
    const items = [{
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || '',
      brand: product.brand,
      slug: product.slug,
      price: product.price,
      color: selectedColor,
      size: selectedSize,
      quantity,
    }];
    const subtotal = product.price * quantity;
    const total = subtotal;
    await api.post('/orders/inquiry', { items, subtotal, total });
  } catch (err) {
    console.debug('Order inquiry creation failed', err?.response?.data?.message || err.message || err);
  }

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${waNumber}?text=${encodedMessage}`;

  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
};

/**
 * Open WhatsApp with a general product enquiry (no size/color selected yet).
 * Used when clicking "Order Now" from a product card.
 *
 * @param {Object} product - The product object
 */
export const openWhatsAppEnquiry = async (product) => {
  const waNumber = await getWhatsAppNumber();
  if (!waNumber) {
    alert('WhatsApp ordering is not configured yet. Please contact us directly.');
    return;
  }

  const productUrl = `${getSiteUrl()}/product/${product.slug}`;
  const price = `₹${product.price.toLocaleString('en-IN')}`;

  let message = `Hello! I am interested in this product from HK Capital.\n\n`;
  message += `📦 *Product:* ${product.name}\n`;
  message += `💰 *Price:* ${price}\n`;

  if (product.sku) {
    message += `🏷️ *Product ID:* ${product.sku}\n`;
  }

  message += `\n🔗 *Product Link:*\n${productUrl}\n\n`;
  message += `Please provide available sizes, colors, and delivery details. Thank you!`;

  try {
    const items = [{
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || '',
      brand: product.brand,
      slug: product.slug,
      price: product.price,
      quantity: 1,
    }];
    const subtotal = product.price;
    const total = subtotal;
    await api.post('/orders/inquiry', { items, subtotal, total });
  } catch (err) {
    console.debug('Order inquiry creation failed', err?.response?.data?.message || err.message || err);
  }

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${waNumber}?text=${encodedMessage}`;

  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
};

/**
 * Open WhatsApp with all cart items as a single message.
 *
 * @param {Array} cartItems - Array of cart item objects
 */
export const openWhatsAppCartOrder = async (cartItems) => {
  const waNumber = await getWhatsAppNumber();
  if (!waNumber) {
    alert('WhatsApp ordering is not configured yet. Please contact us directly.');
    return;
  }

  if (!cartItems || cartItems.length === 0) {
    alert('Your cart is empty.');
    return;
  }

  const siteUrl = getSiteUrl();
  let message = `Hello! I would like to order these products from HK Capital:\n\n`;

  cartItems.forEach((item, index) => {
    message += `*${index + 1}. ${item.name}*\n`;
    if (item.size) message += `   Size: ${item.size}\n`;
    if (item.color) message += `   Color: ${item.color}\n`;
    message += `   Quantity: ${item.quantity}\n`;
    message += `   Price: ₹${(item.price * item.quantity).toLocaleString('en-IN')}\n`;
    if (item.slug) message += `   Link: ${siteUrl}/product/${item.slug}\n`;
    message += `\n`;
  });

  const estimatedTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  message += `━━━━━━━━━━━━━━━━━━━━\n`;
  message += `💰 *Estimated Total: ₹${estimatedTotal.toLocaleString('en-IN')}*\n\n`;
  message += `Please confirm availability and delivery details. Thank you!`;

  try {
    const items = cartItems.map((item) => ({
      product: item._id || item.product,
      name: item.name,
      image: item.image || '',
      brand: item.brand,
      slug: item.slug,
      price: item.price,
      color: item.color,
      size: item.size,
      quantity: item.quantity,
    }));
    const subtotal = cartItems.reduce((s, it) => s + it.price * it.quantity, 0);
    const total = subtotal;
    await api.post('/orders/inquiry', { items, subtotal, total });
  } catch (err) {
    console.debug('Order inquiry creation failed', err?.response?.data?.message || err.message || err);
  }

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${waNumber}?text=${encodedMessage}`;

  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
};

/**
 * Open a general WhatsApp conversation (floating button).
 */
export const openWhatsAppGeneral = async () => {
  const waNumber = await getWhatsAppNumber();
  if (!waNumber) return;

  const message = encodeURIComponent(
    'Hello! I would like to know more about your products at HK Capital Premium Clothing.'
  );
  window.open(`https://wa.me/${waNumber}?text=${message}`, '_blank', 'noopener,noreferrer');
};
