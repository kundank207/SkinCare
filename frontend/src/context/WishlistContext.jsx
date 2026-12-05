import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getApiErrorMessage } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const { addToast } = useToast();
  const [items, setItems] = useState([]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated || isAdmin) {
      setItems([]);
      return;
    }
    try {
      const { data } = await api.get('/customer/wishlist');
      setItems(data.items || []);
    } catch {
      // ignore
    }
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      addToast('Please sign in to save favorites to your wishlist.', 'error');
      return;
    }
    try {
      const { data } = await api.post('/customer/wishlist/toggle', { product_id: productId });
      await fetchWishlist();
      addToast(data.wishlisted ? 'Saved to your wishlist.' : 'Removed from wishlist.');
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  const isWishlisted = (productId) => items.some((i) => i.id === productId);

  return (
    <WishlistContext.Provider value={{ items, fetchWishlist, toggleWishlist, isWishlisted }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
