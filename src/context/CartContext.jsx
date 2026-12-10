import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { products } from '../data/products.js';
import { getCartCount, getCartSubtotal, getCartTotal } from '../utils/cartUtils.js';
import { useProducts } from './ProductContext.jsx';

const CartContext = createContext(null);
const STORAGE_KEY = 'dashora-cart-v1';

function readCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(stored)) return [];
    return stored.filter(
      (item) =>
        item &&
        products.some((product) => product.id === item.id) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { products: liveProducts } = useProducts();
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      count: getCartCount(items),
      subtotal: getCartSubtotal(items, liveProducts),
      total: getCartTotal(items, liveProducts),
      addItem(id) {
        if (!products.some((product) => product.id === id)) return;
        setItems((current) => {
          const existing = current.find((item) => item.id === id);
          return existing
            ? current.map((item) =>
                item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
              )
            : [...current, { id, quantity: 1 }];
        });
      },
      setQuantity(id, quantity) {
        setItems((current) =>
          quantity <= 0
            ? current.filter((item) => item.id !== id)
            : current.map((item) => (item.id === id ? { ...item, quantity } : item)),
        );
      },
      removeItem(id) {
        setItems((current) => current.filter((item) => item.id !== id));
      },
      clearCart() {
        setItems([]);
      },
    }),
    [items, liveProducts],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
