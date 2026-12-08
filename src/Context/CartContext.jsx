import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('sp-cart');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('sp-cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  const addToCart = (product, maxQty) => {
    const productName = product.name ?? product.n ?? 'Product';
    const unitPrice = Number(product.price ?? product.p ?? 0);
    const availableStock = Number(
      maxQty !== undefined ? maxQty : (product.quantityAvailable ?? product.s ?? 0)
    );
    const current = cart[product.id]?.q || 0;

    if (current >= availableStock) {
      return { success: false, message: `Only ${availableStock} available in stock` };
    }

    setCart((prev) => ({
      ...prev,
      [product.id]: {
        ...product,
        id: product.id,
        name: productName,
        n: productName,
        price: unitPrice,
        p: unitPrice,
        quantityAvailable: availableStock,
        s: availableStock,
        q: current + 1,
      },
    }));

    return { success: true, message: `${productName} added to cart` };
  };

  const updateQty = (id, delta) => {
    setCart((prev) => {
      const item = prev[id];
      if (!item) return prev;
      const nextQ = item.q + delta;
      if (nextQ <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      const stockLimit = Number(item.quantityAvailable ?? item.s ?? 0);
      if (stockLimit > 0 && nextQ > stockLimit) {
        return prev;
      }
      return {
        ...prev,
        [id]: { ...item, q: nextQ },
      };
    });
  };

  const removeFromCart = (id) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const clearCart = () => {
    setCart({});
  };

  const items = Object.values(cart);
  const cartCount = items.reduce((acc, curr) => acc + curr.q, 0);
  const subtotal = items.reduce((acc, curr) => acc + curr.q * Number(curr.price ?? curr.p ?? 0), 0);
  const total = subtotal;

  return (
    <CartContext.Provider
      value={{
        cart,
        items,
        cartCount,
        subtotal,
        total,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        isNotifOpen,
        setIsNotifOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
