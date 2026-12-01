import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

const INITIAL_PRODUCTS = [
  { id: 1, n: 'Industrial Shelf Unit', c: 'Storage', p: 24500, s: 120, i: 'layers', desc: 'Heavy-duty steel shelving unit' },
  { id: 2, n: 'Barcode Scanner X2', c: 'Devices', p: 18900, s: 8, i: 'cpu', desc: 'Wireless 2D industrial barcode scanner' },
  { id: 3, n: 'Thermal Label Roll', c: 'Packaging', p: 1250, s: 3, i: 'tag', desc: '100×150 mm standard shipping labels' },
  { id: 4, n: 'Pallet Jack 2.5T', c: 'Equipment', p: 62000, s: 34, i: 'truck', desc: 'Manual hydraulic pallet truck 2500kg' },
  { id: 5, n: 'Safety Vest Hi-Vis', c: 'Safety', p: 2100, s: 0, i: 'shield', desc: 'High-visibility safety vest with reflectors' },
  { id: 6, n: 'Packing Tape 48mm', c: 'Packaging', p: 480, s: 900, i: 'box', desc: 'Brown heavy-duty carton sealing tape' },
  { id: 7, n: 'Mobile POS Terminal', c: 'Devices', p: 54000, s: 22, i: 'mobile', desc: 'Handheld Android terminal with scanner' },
  { id: 8, n: 'Storage Bin Set (12)', c: 'Storage', p: 6200, s: 75, i: 'box', desc: 'Stackable parts organizers (pack of 12)' }
];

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
    const current = cart[product.id]?.q || 0;
    const limit = maxQty !== undefined ? maxQty : product.s;
    if (current >= limit) {
      return { success: false, message: `Only ${limit} available in stock` };
    }
    setCart(prev => ({
      ...prev,
      [product.id]: {
        ...product,
        q: current + 1
      }
    }));
    return { success: true, message: `${product.n} added to cart` };
  };

  const updateQty = (id, delta) => {
    setCart(prev => {
      const item = prev[id];
      if (!item) return prev;
      const nextQ = item.q + delta;
      if (nextQ <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      if (item.s && nextQ > item.s) {
        return prev;
      }
      return {
        ...prev,
        [id]: { ...item, q: nextQ }
      };
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => {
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
  const subtotal = items.reduce((acc, curr) => acc + curr.q * curr.p, 0);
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
        INITIAL_PRODUCTS
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
