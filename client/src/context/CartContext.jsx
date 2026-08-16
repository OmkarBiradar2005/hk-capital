import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { getGuestCart, saveGuestCart } from '../utils/helpers';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load cart on mount or auth change
  useEffect(() => {
    if (isAuthenticated) {
      fetchServerCart();
    } else {
      setItems(getGuestCart());
    }
  }, [isAuthenticated]);

  const fetchServerCart = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/cart');
      setItems(data.data.cart?.items || []);
    } catch {
      // Fall back to empty cart if fetch fails
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = useCallback(async (product, color, size, quantity = 1) => {
    if (isAuthenticated) {
      try {
        const { data } = await api.post('/cart', {
          productId: product._id,
          color,
          size,
          quantity,
        });
        setItems(data.data.cart.items);
        toast.success('Added to cart!');
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not add to cart');
      }
    } else {
      // Guest cart — use localStorage
      const guestCart = getGuestCart();

      // Determine available stock from product variants
      const variant = product.variants?.find((v) => v.color === color && v.size === size);
      const availableStock = variant ? variant.stock : product.totalStock || 0;

      const existingIdx = guestCart.findIndex(
        (item) => item.product === product._id && item.color === color && item.size === size
      );

      if (existingIdx > -1) {
        const existingQty = guestCart[existingIdx].quantity || 0;
        const newQty = existingQty + quantity;
        if (newQty > availableStock) {
          toast.error(`Only ${availableStock} items available in this variant`);
          return;
        }
        guestCart[existingIdx].quantity = newQty;
      } else {
        if (quantity > availableStock) {
          toast.error(`Only ${availableStock} items available in this variant`);
          return;
        }
        const primaryImg = product.images?.find((i) => i.isPrimary) || product.images?.[0];
        guestCart.push({
          product: product._id,
          name: product.name,
          image: primaryImg?.url || '',
          price: product.price,
          originalPrice: product.originalPrice,
          brand: product.brand,
          slug: product.slug,
          color,
          size,
          quantity,
          maxStock: availableStock,
        });
      }
      saveGuestCart(guestCart);
      setItems(guestCart);
      toast.success('Added to cart!');
    }
  }, [isAuthenticated]);

  const removeFromCart = useCallback(async (itemId) => {
    if (isAuthenticated) {
      try {
        const { data } = await api.delete(`/cart/${itemId}`);
        setItems(data.data.cart.items);
      } catch {
        toast.error('Could not remove item');
      }
    } else {
      const updated = items.filter((_, i) => i !== itemId);
      saveGuestCart(updated);
      setItems(updated);
    }
  }, [isAuthenticated, items]);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    if (quantity < 1) return;
    if (isAuthenticated) {
      try {
        const { data } = await api.put(`/cart/${itemId}`, { quantity });
        setItems(data.data.cart.items);
      } catch {
        toast.error('Could not update quantity');
      }
    } else {
      const updated = items.map((item, i) => {
        if (i !== itemId) return item;
        const availableStock = item.maxStock || item.availableStock || 0;
        if (quantity > availableStock) {
          toast.error(`Only ${availableStock} items available in this variant`);
          return item;
        }
        return { ...item, quantity };
      });
      saveGuestCart(updated);
      setItems(updated);
    }
  }, [isAuthenticated, items]);

  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      try {
        await api.delete('/cart');
      } catch { /* ignore */ }
    }
    saveGuestCart([]);
    setItems([]);
  }, [isAuthenticated]);

  const cartCount = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const cartTotal = items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);

  return (
    <CartContext.Provider value={{
      items,
      loading,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartCount,
      cartTotal,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
