import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [toast, setToast] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const syncCartAndWishlist = useCallback(async () => {
    try {
      const [cRes, wRes] = await Promise.all([api.getCart(), api.getWishlist()]);
      setCart(cRes.cart || []);
      setWishlist(wRes.wishlist || []);
    } catch {
      setCart([]);
      setWishlist([]);
    }
  }, []);

  useEffect(() => {
    async function restoreSession() {
      const token = getStoredToken();
      if (!token) {
        setLoadingAuth(false);
        return;
      }
      try {
        const res = await api.me();
        setUser(res.user);
        setWishlist(res.user.wishlist || []);
        await syncCartAndWishlist();
      } catch {
        setStoredToken(null);
        setUser(null);
      } finally {
        setLoadingAuth(false);
      }
    }
    restoreSession();
  }, [syncCartAndWishlist]);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    setStoredToken(res.token);
    setUser(res.user);
    setWishlist(res.user.wishlist || []);
    await syncCartAndWishlist();
    showToast(`Welcome back, ${res.user.name}!`);
    return res.user;
  };

  const register = async (name, email, password) => {
    const res = await api.register({ name, email, password });
    setStoredToken(res.token);
    setUser(res.user);
    setWishlist([]);
    setCart([]);
    showToast('Account created & signed in!');
    return res.user;
  };

  const demoLogin = async (role) => {
    if (role === 'admin') {
      return login('admin@techvault.io', 'admin123');
    }
    return login('shivam@techvault.io', 'customer123');
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setCart([]);
    setWishlist([]);
    showToast('Signed out cleanly.', 'info');
  };

  const addToCart = async (productId, quantity = 1, variant) => {
    if (!user) {
      showToast('Please sign in first (try Quick Demo Login at top!).', 'error');
      return false;
    }
    const res = await api.addToCart({ productId, quantity, variant });
    setCart(res.cart || []);
    showToast('Added item to cart!');
    return true;
  };

  const updateCartQuantity = async (productId, quantity) => {
    const res = await api.updateCart({ productId, quantity });
    setCart(res.cart || []);
  };

  const removeFromCart = async (productId) => {
    const res = await api.removeFromCart(productId);
    setCart(res.cart || []);
    showToast('Item removed.', 'info');
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      showToast('Sign in to save items to your wishlist.', 'error');
      return;
    }
    const res = await api.toggleWishlist(productId);
    setWishlist(res.wishlist || []);
  };

  const refreshProfile = async () => {
    const res = await api.me();
    setUser(res.user);
    setWishlist(res.user.wishlist || []);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        cart,
        setCart,
        wishlist,
        loadingAuth,
        toast,
        showToast,
        login,
        register,
        demoLogin,
        logout,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        toggleWishlist,
        syncCartAndWishlist,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
