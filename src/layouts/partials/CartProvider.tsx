"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export type BagProduct = {
  id: string;
  name: string;
  price: number;
  image: string;
  alt: string;
  size?: string;
};

export type BagItem = BagProduct & { quantity: number };

type CartContextValue = {
  items: BagItem[];
  itemCount: number;
  subtotal: number;
  isOpen: boolean;
  addToBag: (product: BagProduct, quantity?: number) => void;
  removeFromBag: (productId: string, size?: string) => void;
  clearBag: () => void;
  setIsOpen: (isOpen: boolean) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within the cart provider.");
  }
  return context;
};

const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<BagItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addToBag = useCallback((product: BagProduct, quantity = 1) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === product.id && item.size === product.size,
      );
      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id && item.size === product.size
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [...currentItems, { ...product, quantity }];
    });
  }, []);

  const removeFromBag = useCallback((productId: string, size?: string) => {
    setItems((currentItems) =>
      currentItems.filter(
        (item) => item.id !== productId || item.size !== size,
      ),
    );
  }, []);

  const clearBag = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((count, item) => count + item.quantity, 0),
      subtotal: items.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      ),
      isOpen,
      addToBag,
      removeFromBag,
      clearBag,
      setIsOpen,
    }),
    [items, isOpen, addToBag, removeFromBag, clearBag],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartProvider;
