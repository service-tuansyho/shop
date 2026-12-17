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
};

export type BagItem = BagProduct & { quantity: number };

type CartContextValue = {
  items: BagItem[];
  itemCount: number;
  subtotal: number;
  isOpen: boolean;
  addToBag: (product: BagProduct) => void;
  removeFromBag: (productId: string) => void;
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

  const addToBag = useCallback((product: BagProduct) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === product.id);
      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...currentItems, { ...product, quantity: 1 }];
    });
  }, []);

  const removeFromBag = useCallback((productId: string) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId),
    );
  }, []);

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
      setIsOpen,
    }),
    [items, isOpen, addToBag, removeFromBag],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartProvider;
