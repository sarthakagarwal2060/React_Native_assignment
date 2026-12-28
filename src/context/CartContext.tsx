import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

type CartContextValue = {
  cartItems: CartItem[];
  totalItems: number;
  totalAmount: number;
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = useCallback((product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, count: item.count + 1 } : item
        );
      }
      return [...prev, { product, count: 1 }];
    });
  }, []);

  const decrementQuantity = useCallback((productId: string) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === productId);
      if (!existing) {
        return prev;
      }
      if (existing.count <= 1) {
        return prev.filter((item) => item.product.id !== productId);
      }
      return prev.map((item) =>
        item.product.id === productId ? { ...item, count: item.count - 1 } : item
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const getProductCount = useCallback(
    (productId: string) => {
      return cartItems.find((item) => item.product.id === productId)?.count ?? 0;
    },
    [cartItems]
  );

  // Derived totals calculated from cartItems (single source of truth)
  const totalItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.count, 0),
    [cartItems]
  );

  const totalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.product.price * item.count, 0),
    [cartItems]
  );

  const value = useMemo(
    () => ({
      cartItems,
      totalItems,
      totalAmount,
      addToCart,
      decrementQuantity,
      removeFromCart,
      clearCart,
      getProductCount,
    }),
    [cartItems, totalItems, totalAmount, addToCart, decrementQuantity, removeFromCart, clearCart, getProductCount]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
