"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, OrderRecord, Product } from "@/lib/types";
import { getEffectivePrice } from "@/lib/catalog";

interface StoreContextValue {
  cart: CartItem[];
  wishlist: number[];
  orders: OrderRecord[];
  cartDrawerOpen: boolean;
  quickViewProduct: Product | null;
  toastMessage: string | null;
  cartCount: number;
  cartSubtotal: number;
  setCartDrawerOpen: (open: boolean) => void;
  setQuickViewProduct: (product: Product | null) => void;
  addToCart: (product: Product, quantity?: number, selectedOption?: string) => void;
  addMenuSetToCart: (entries: Array<{ product: Product; quantity: number }>, label?: string) => void;
  updateCartQuantity: (productId: number, selectedOption: string | undefined, qty: number) => void;
  removeFromCart: (productId: number, selectedOption?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  saveOrder: (order: OrderRecord) => void;
  getSavedOrder: (orderNumber: string) => OrderRecord | undefined;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "routecatering_cart_v1";
const WISHLIST_KEY = "routecatering_wishlist_v1";
const ORDERS_KEY = "routecatering_orders_v1";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setCart(safeParse<CartItem[]>(window.localStorage.getItem(CART_KEY), []));
      setWishlist(safeParse<number[]>(window.localStorage.getItem(WISHLIST_KEY), []));
      setOrders(safeParse<OrderRecord[]>(window.localStorage.getItem(ORDERS_KEY), []));
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }, [orders, hydrated]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, selectedOption?: string) => {
      const unitPrice = getEffectivePrice(product);
      const image = product.images[0] || "/images/routecatering-logo.png";
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.selectedOption === selectedOption
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            sku: product.sku,
            image,
            unitPrice,
            originalPrice: product.price,
            quantity,
            selectedOption,
            categoryName: product.categoryName,
            servingTag: product.servingTag,
          },
        ];
      });
      showToast(`«${product.name}» захиалгын сагсанд орлоо`);
    },
    [showToast]
  );

  const addMenuSetToCart = useCallback(
    (entries: Array<{ product: Product; quantity: number }>, label?: string) => {
      setCart((prev) => {
        const next = [...prev];
        for (const { product, quantity } of entries) {
          const qty = Math.max(1, quantity);
          const unitPrice = getEffectivePrice(product);
          const image = product.images[0] || "/images/routecatering-logo.png";
          const idx = next.findIndex((i) => i.productId === product.id && !i.selectedOption);
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
          } else {
            next.push({
              productId: product.id,
              slug: product.slug,
              name: product.name,
              sku: product.sku,
              image,
              unitPrice,
              originalPrice: product.price,
              quantity: qty,
              categoryName: product.categoryName,
              servingTag: product.servingTag,
            });
          }
        }
        return next;
      });
      showToast(label ? `«${label}» меню сагсанд нэмэгдлээ` : "Сонгосон меню сагсанд орлоо");
      setCartDrawerOpen(true);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: number, selectedOption: string | undefined, qty: number) => {
      setCart((prev) => {
        if (qty <= 0) {
          return prev.filter(
            (i) => !(i.productId === productId && i.selectedOption === selectedOption)
          );
        }
        return prev.map((i) =>
          i.productId === productId && i.selectedOption === selectedOption
            ? { ...i, quantity: qty }
            : i
        );
      });
    },
    []
  );

  const removeFromCart = useCallback((productId: number, selectedOption?: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.selectedOption === selectedOption))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: number) => {
      setWishlist((prev) => {
        if (prev.includes(productId)) {
          showToast("Хадгалсан цэснээс хаслаа");
          return prev.filter((id) => id !== productId);
        }
        showToast("Дуртай хоолондоо хадгаллаа");
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((productId: number) => wishlist.includes(productId), [wishlist]);

  const saveOrder = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev.filter((o) => o.orderNumber !== order.orderNumber)]);
  }, []);

  const getSavedOrder = useCallback(
    (orderNumber: string) => orders.find((o) => o.orderNumber === orderNumber),
    [orders]
  );

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      orders,
      cartDrawerOpen,
      quickViewProduct,
      toastMessage,
      cartCount,
      cartSubtotal,
      setCartDrawerOpen,
      setQuickViewProduct,
      addToCart,
      addMenuSetToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      saveOrder,
      getSavedOrder,
      showToast,
    }),
    [
      cart,
      wishlist,
      orders,
      cartDrawerOpen,
      quickViewProduct,
      toastMessage,
      cartCount,
      cartSubtotal,
      addToCart,
      addMenuSetToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      saveOrder,
      getSavedOrder,
      showToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
