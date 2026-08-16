/**
 * Format price in Indian Rupee format
 */
export const formatPrice = (price) => {
  return `₹${Number(price).toLocaleString('en-IN')}`;
};

/**
 * Calculate discount percentage
 */
export const calcDiscount = (price, originalPrice) => {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
};

/**
 * Generate a URL-safe slug from a string
 */
export const slugify = (text) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Truncate text to a maximum length
 */
export const truncate = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
};

/**
 * Get primary image URL from product images array
 */
export const getPrimaryImage = (images, fallback = '/placeholder.jpg') => {
  if (!images || images.length === 0) return fallback;
  const primary = images.find((img) => img && (img.isPrimary || img.isPrimary === true));
  const pick = primary || images[0];
  // support both string entries and object entries
  const url = typeof pick === 'string' ? pick : (pick.url || pick.secure_url || pick.path || '');
  return resolveImageUrl(url, fallback);
};

/**
 * Resolve an image URL returned by the backend to a browser-accessible URL.
 * - If `url` is already absolute (starts with http/https) return as-is.
 * - If `url` starts with a leading slash (e.g. `/uploads/...`), prefix it with the API origin.
 * - If `url` is a relative path (e.g. `uploads/...`), prefix with API origin and leading slash.
 */
export const resolveImageUrl = (url, fallback = '/placeholder.jpg') => {
  if (!url) return fallback;

  // If url is an object (e.g., cloudinary response), try to extract a usable string
  if (typeof url === 'object') {
    // common fields: secure_url, secureUrl, url, path
    const candidates = ['secure_url', 'secureUrl', 'url', 'path', 'publicUrl', 'src'];
    for (const key of candidates) {
      if (url[key] && typeof url[key] === 'string' && url[key].trim()) return resolveImageUrl(url[key], fallback);
    }
    // if the object has a nested structure, attempt to JSON-stringify and fall back
    try {
      const maybe = Object.values(url).find((v) => typeof v === 'string' && v.trim());
      if (maybe) return resolveImageUrl(maybe, fallback);
    } catch (e) {
      // ignore
    }
    return fallback;
  }

  const trimmed = String(url).trim();
  if (!trimmed) return fallback;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  // Derive API origin from Vite env or fallback to localhost:5000
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const apiOrigin = apiBase.replace(/\/api\/?$/, '');

  if (trimmed.startsWith('/')) return `${apiOrigin}${trimmed}`;
  return `${apiOrigin}/${trimmed}`;
};

/**
 * Get stock status for a product/variant
 */
export const getStockStatus = (stock) => {
  if (stock === 0) return { label: 'Out of Stock', color: 'error', available: false };
  if (stock <= 5) return { label: `Only ${stock} left`, color: 'warning', available: true };
  return { label: 'In Stock', color: 'success', available: true };
};

/**
 * Format date string
 */
export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Get guest cart from localStorage
 */
export const getGuestCart = () => {
  try {
    const cart = localStorage.getItem('hk_guest_cart');
    return cart ? JSON.parse(cart) : [];
  } catch {
    return [];
  }
};

/**
 * Save guest cart to localStorage
 */
export const saveGuestCart = (items) => {
  localStorage.setItem('hk_guest_cart', JSON.stringify(items));
};

/**
 * Scroll to top of page smoothly
 */
export const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

/**
 * Generate star rating display array
 */
export const getStarRating = (rating) => {
  return Array.from({ length: 5 }, (_, i) => {
    if (i < Math.floor(rating)) return 'full';
    if (i < rating) return 'half';
    return 'empty';
  });
};
