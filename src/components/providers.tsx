"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isRecord, MAX_ORDER_ITEM_QUANTITY } from "@/lib/validation";

/* ---------------------------------- Types --------------------------------- */

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
};

export type CartItem = {
  id: string;
  name: string;
  price: number;
  isVeg: boolean;
  imageUrl: string;
  qty: number;
};

export type CartRestaurant = {
  id: string;
  name: string;
  slug: string;
  deliveryFee: number;
};

function isStoredCartItem(value: unknown): value is CartItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    typeof value.isVeg === "boolean" &&
    typeof value.imageUrl === "string" &&
    typeof value.qty === "number" &&
    Number.isInteger(value.qty) &&
    value.qty > 0
  );
}

function isStoredCartRestaurant(value: unknown): value is CartRestaurant {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.slug === "string" &&
    typeof value.deliveryFee === "number" &&
    Number.isFinite(value.deliveryFee)
  );
}

/* ---------------------------------- Auth ---------------------------------- */

type AuthCtx = {
  user: AuthUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthCtx | null>(null);

async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    const data = await res.json();
    return data.user ?? null;
  } catch {
    return null;
  }
}

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setUser(await fetchCurrentUser());
    setLoading(false);
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    fetchCurrentUser().then((currentUser) => {
      if (!active) return;
      setUser(currentUser);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({ user, loading, refresh, logout }),
    [user, loading, refresh, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside Providers");
  return ctx;
}

/* ---------------------------------- Cart ---------------------------------- */

type CartCtx = {
  ready: boolean;
  items: CartItem[];
  restaurant: CartRestaurant | null;
  isOpen: boolean;
  count: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    item: Omit<CartItem, "qty">,
    restaurant: CartRestaurant
  ) => "added" | "conflict";
  replaceCart: (item: Omit<CartItem, "qty">, restaurant: CartRestaurant) => void;
  increment: (id: string) => void;
  decrement: (id: string) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  loadCart: (items: CartItem[], restaurant: CartRestaurant) => void;
  getQty: (id: string) => number;
};

const CartContext = createContext<CartCtx | null>(null);
const STORAGE_KEY = "chowk_cart_v1";

function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [restaurant, setRestaurant] = useState<CartRestaurant | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (isRecord(parsed)) {
            const restoredItems = Array.isArray(parsed.items)
              ? parsed.items.filter(isStoredCartItem).map((item) => ({
                  ...item,
                  qty: Math.min(item.qty, MAX_ORDER_ITEM_QUANTITY),
                }))
              : [];
            setItems(restoredItems);
            setRestaurant(
              isStoredCartRestaurant(parsed.restaurant) ? parsed.restaurant : null
            );
          }
        }
      } catch {
        /* ignore */
      }
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, restaurant }));
  }, [items, restaurant, hydrated]);

  const addItem = useCallback<CartCtx["addItem"]>(
    (item, rest) => {
      if (restaurant && restaurant.id !== rest.id && items.length > 0) {
        return "conflict";
      }

      setItems((prev) => {
        const existing = prev.find((p) => p.id === item.id);
        if (existing) {
          return prev.map((p) =>
            p.id === item.id && p.qty < MAX_ORDER_ITEM_QUANTITY
              ? { ...p, qty: p.qty + 1 }
              : p
          );
        }
        return [...prev, { ...item, qty: 1 }];
      });
      setRestaurant(rest);
      return "added";
    },
    [items, restaurant]
  );

  const replaceCart = useCallback((item: Omit<CartItem, "qty">, rest: CartRestaurant) => {
    setRestaurant(rest);
    setItems([{ ...item, qty: 1 }]);
  }, []);

  const increment = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((p) =>
        p.id === id && p.qty < MAX_ORDER_ITEM_QUANTITY
          ? { ...p, qty: p.qty + 1 }
          : p
      )
    );
  }, []);

  const decrement = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev
        .map((p) => (p.id === id ? { ...p, qty: p.qty - 1 } : p))
        .filter((p) => p.qty > 0);
      if (next.length === 0) setRestaurant(null);
      return next;
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (next.length === 0) setRestaurant(null);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setRestaurant(null);
  }, []);

  const loadCart = useCallback((nextItems: CartItem[], rest: CartRestaurant) => {
    setRestaurant(rest);
    setItems(nextItems);
  }, []);

  const getQty = useCallback(
    (id: string) => items.find((i) => i.id === id)?.qty ?? 0,
    [items]
  );

  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);
  const subtotal = useMemo(
    () => items.reduce((s, i) => s + i.qty * i.price, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      ready: hydrated,
      items,
      restaurant,
      isOpen,
      count,
      subtotal,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      replaceCart,
      increment,
      decrement,
      removeItem,
      clearCart,
      loadCart,
      getQty,
    }),
    [hydrated, items, restaurant, isOpen, count, subtotal, addItem, replaceCart, increment, decrement, removeItem, clearCart, loadCart, getQty]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside Providers");
  return ctx;
}

/* ---------------------------------- Toast --------------------------------- */

type Toast = { id: number; message: string; tone: "success" | "info" | "error" };

type ToastCtx = {
  toasts: Toast[];
  push: (message: string, tone?: Toast["tone"]) => void;
};

const ToastContext = createContext<ToastCtx | null>(null);

function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const push = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const value = useMemo(() => ({ toasts, push }), [toasts, push]);
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside Providers");
  return ctx;
}

/* --------------------------------- Combined -------------------------------- */

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>{children}</CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
