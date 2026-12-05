import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getApiErrorMessage } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const { addToast } = useToast();
  const [cart, setCart] = useState({ items: [], subtotal: 0, shippingFee: 0, total: 0, itemCount: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || isAdmin) {
      setCart({ items: [], subtotal: 0, shippingFee: 0, total: 0, itemCount: 0 });
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.get('/cart');
      setCart({
        items: data.items || [],
        subtotal: data.subtotal || 0,
        shippingFee: data.shippingFee || 0,
        total: data.total || 0,
        itemCount: data.itemCount || 0,
      });
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      addToast('Please sign in to add items to your bag.', 'error');
      return false;
    }
    try {
      const { data } = await api.post('/cart/items', { product_id: productId, quantity });
      setCart({
        items: data.items,
        subtotal: data.subtotal,
        shippingFee: data.shippingFee,
        total: data.total,
        itemCount: data.itemCount,
      });
      addToast('Added to your OliveCris bag.');
      return true;
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
      return false;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/items/${itemId}`, { quantity });
      setCart({
        items: data.items,
        subtotal: data.subtotal,
        shippingFee: data.shippingFee,
        total: data.total,
        itemCount: data.itemCount,
      });
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/items/${itemId}`);
      setCart({
        items: data.items,
        subtotal: data.subtotal,
        shippingFee: data.shippingFee,
        total: data.total,
        itemCount: data.itemCount,
      });
      addToast('Removed from bag.');
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <CartContext.Provider value={{ ...cart, loading, fetchCart, addToCart, updateQuantity, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
