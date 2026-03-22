import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { Cart, AddToCartPayload } from '@/interfaces';
import { cartApi } from '@/services';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: Cart | null;
  itemsCount: number;
  isLoading: boolean;
  addToCart: (payload: AddToCartPayload) => Promise<void>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  refreshCart: () => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      setIsLoading(true);
      const cartData = await cartApi.getCart();
      setCart(cartData);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshCart();
    } else {
      setCart(null);
    }
  }, [isAuthenticated, refreshCart]);

  const addToCart = async (payload: AddToCartPayload) => {
    try {
      await cartApi.addItem(payload);
      await refreshCart();
    } catch (error) {
      throw error;
    }
  };

  const updateQuantity = async (variant_id: string, quantity: number) => {
    try {
      await cartApi.updateItem({ variant_id, quantity });
      await refreshCart();
    } catch (error) {
      throw error;
    }
  };

  const removeItem = async (variant_id: string) => {
    try {
      await cartApi.removeItem(variant_id);
      await refreshCart();
    } catch (error) {
      throw error;
    }
  };

  const clearCart = () => {
    setCart(null);
  };

  const itemsCount = cart?.items.reduce((total, item) => total + item.quantity, 0) || 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        itemsCount,
        isLoading,
        addToCart,
        updateQuantity,
        removeItem,
        refreshCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
