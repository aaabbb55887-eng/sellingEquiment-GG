import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useGetCart } from '@workspace/api-client-react';

interface CartState {
  cartId: number | null;
  setCartId: (id: number) => void;
  clearCartId: () => void;
}

const CartContext = createContext<CartState | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartId, setCartIdState] = useState<number | null>(() => {
    const saved = localStorage.getItem('netforge_cart_id');
    return saved ? parseInt(saved, 10) : null;
  });

  const setCartId = (id: number) => {
    setCartIdState(id);
    localStorage.setItem('netforge_cart_id', id.toString());
  };

  const clearCartId = () => {
    setCartIdState(null);
    localStorage.removeItem('netforge_cart_id');
  };

  return (
    <CartContext.Provider value={{ cartId, setCartId, clearCartId }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCartState() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCartState must be used within a CartProvider');
  }
  return context;
}
