import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);

const GUEST_KEY = 'hk_wishlist';

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [items, setItems] = useState([]); // array of product objects
  const [loading, setLoading] = useState(false);

  const fetchServerWishlist = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/wishlist');
      setItems((data.data.wishlist?.products || []).map((p) => p.product));
    } catch (err) {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadGuestWishlist = () => {
    try {
      const raw = localStorage.getItem(GUEST_KEY);
      const stored = raw ? JSON.parse(raw) : [];
      // stored is array of product objects for guest
      setItems(stored || []);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      // merge guest wishlist into server
      const guestRaw = localStorage.getItem(GUEST_KEY);
      const guestIds = guestRaw ? JSON.parse(guestRaw) : [];
      if (guestIds.length > 0) {
        (async () => {
          for (const pid of guestIds) {
            try {
              await api.post('/wishlist', { productId: pid });
            } catch (e) {
              // ignore duplicates/errors
            }
          }
          localStorage.removeItem(GUEST_KEY);
          fetchServerWishlist();
        })();
      } else {
        fetchServerWishlist();
      }
    } else {
      loadGuestWishlist();
    }
  }, [isAuthenticated, fetchServerWishlist]);

  const addToWishlist = async (product) => {
    if (isAuthenticated) {
      try {
        const { data } = await api.post('/wishlist', { productId: product._id });
        setItems((data.data.wishlist.products || []).map((p) => p.product));
        toast.success('Added to wishlist');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not add to wishlist');
      }
    } else {
      // guest: store product objects
      try {
        const raw = localStorage.getItem(GUEST_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        const exists = arr.find((p) => p._id === product._id);
        if (!exists) arr.push({ _id: product._id, name: product.name, slug: product.slug, price: product.price, sku: product.sku, images: product.images, brand: product.brand });
        localStorage.setItem(GUEST_KEY, JSON.stringify(arr));
        setItems(arr);
        toast.success('Added to wishlist');
      } catch {
        toast.error('Could not add to wishlist');
      }
    }
  };

  const removeFromWishlist = async (productId) => {
    if (isAuthenticated) {
      try {
        const { data } = await api.delete(`/wishlist/${productId}`);
        setItems((data.data.wishlist.products || []).map((p) => p.product));
        toast.success('Removed from wishlist');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not remove from wishlist');
      }
    } else {
      try {
        const raw = localStorage.getItem(GUEST_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        const updated = arr.filter((p) => p._id !== productId);
        localStorage.setItem(GUEST_KEY, JSON.stringify(updated));
        setItems(updated);
        toast.success('Removed from wishlist');
      } catch {
        toast.error('Could not remove from wishlist');
      }
    }
  };

  const isInWishlist = (productId) => {
    return items.some((p) => p._id?.toString() === productId?.toString());
  };

  const value = {
    items,
    loading,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    fetchServerWishlist,
    count: items.length,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};

export default WishlistContext;
