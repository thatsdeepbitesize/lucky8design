"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { readStorage, writeStorage } from "@/lib/browser-store";
import type { CartLine } from "@/lib/catalog-shared";
import { FREE_SHIPPING_THRESHOLD_CENTS, MAX_LINE_QTY, STORAGE_KEYS } from "@/lib/site";

type AddInput = Omit<CartLine, "qty" | "key"> & { qty?: number };

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  /** True once localStorage has been read (server always renders empty). */
  hydrated: boolean;
}

type Action =
  | { type: "hydrate"; lines: CartLine[] }
  | { type: "add"; line: AddInput }
  | { type: "remove"; key: string }
  | { type: "setQty"; key: string; qty: number }
  | { type: "clear" }
  | { type: "open" }
  | { type: "close" }
  | { type: "toggle" };

const clampQty = (n: number) => Math.min(MAX_LINE_QTY, Math.max(1, Math.round(n)));
const lineKey = (productId: string, flavorSlug: string) => `${productId}:${flavorSlug}`;

function reducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case "hydrate":
      return { ...state, lines: action.lines, hydrated: true };
    case "add": {
      const key = lineKey(action.line.productId, action.line.flavorSlug);
      const addQty = clampQty(action.line.qty ?? 1);
      const existing = state.lines.find((l) => l.key === key);
      const lines = existing
        ? state.lines.map((l) => (l.key === key ? { ...l, qty: clampQty(l.qty + addQty) } : l))
        : [...state.lines, { ...action.line, key, qty: addQty }];
      return { ...state, lines, isOpen: true };
    }
    case "remove":
      return { ...state, lines: state.lines.filter((l) => l.key !== action.key) };
    case "setQty":
      return {
        ...state,
        lines: state.lines.map((l) => (l.key === action.key ? { ...l, qty: clampQty(action.qty) } : l)),
      };
    case "clear":
      return { ...state, lines: [] };
    case "open":
      return { ...state, isOpen: true };
    case "close":
      return { ...state, isOpen: false };
    case "toggle":
      return { ...state, isOpen: !state.isOpen };
  }
}

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.key === "string" &&
    typeof v.productId === "string" &&
    typeof v.flavorSlug === "string" &&
    typeof v.name === "string" &&
    typeof v.flavorName === "string" &&
    typeof v.category === "string" &&
    (v.image === null || (typeof v.image === "string" && v.image.startsWith("/products/"))) &&
    typeof v.unitPriceCents === "number" &&
    Number.isInteger(v.unitPriceCents) &&
    typeof v.qty === "number"
  );
}

interface CartContextValue {
  lines: CartLine[];
  isOpen: boolean;
  /** True once localStorage has been read (avoid hydration mismatches). */
  hydrated: boolean;
  itemCount: number;
  subtotalCents: number;
  freeShippingThresholdCents: number;
  remainingForFreeShippingCents: number;
  /** 0–1 progress toward free shipping. */
  freeShippingProgress: number;
  qualifiesForFreeShipping: boolean;
  addItem: (line: AddInput) => void;
  removeItem: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { lines: [], isOpen: false, hydrated: false });
  const { hydrated } = state;

  // Restore the persisted cart after mount (external system → reducer).
  useEffect(() => {
    let lines: CartLine[] = [];
    try {
      const parsed: unknown = JSON.parse(readStorage(STORAGE_KEYS.cart) ?? "[]");
      if (Array.isArray(parsed)) {
        lines = parsed.filter(isCartLine).map((l) => ({ ...l, qty: clampQty(l.qty) }));
      }
    } catch {
      /* corrupt storage — start empty */
    }
    dispatch({ type: "hydrate", lines });
  }, []);

  // Persist after hydration (never overwrite storage with the SSR empty cart).
  useEffect(() => {
    if (hydrated) writeStorage(STORAGE_KEYS.cart, JSON.stringify(state.lines));
  }, [state.lines, hydrated]);

  const addItem = useCallback((line: AddInput) => dispatch({ type: "add", line }), []);
  const removeItem = useCallback((key: string) => dispatch({ type: "remove", key }), []);
  const setQty = useCallback((key: string, qty: number) => dispatch({ type: "setQty", key, qty }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);
  const openCart = useCallback(() => dispatch({ type: "open" }), []);
  const closeCart = useCallback(() => dispatch({ type: "close" }), []);
  const toggleCart = useCallback(() => dispatch({ type: "toggle" }), []);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = state.lines.reduce((n, l) => n + l.qty, 0);
    const subtotalCents = state.lines.reduce((n, l) => n + l.unitPriceCents * l.qty, 0);
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents);
    return {
      lines: state.lines,
      isOpen: state.isOpen,
      hydrated,
      itemCount,
      subtotalCents,
      freeShippingThresholdCents: FREE_SHIPPING_THRESHOLD_CENTS,
      remainingForFreeShippingCents: remaining,
      freeShippingProgress: Math.min(1, subtotalCents / FREE_SHIPPING_THRESHOLD_CENTS),
      qualifiesForFreeShipping: remaining === 0 && subtotalCents > 0,
      addItem,
      removeItem,
      setQty,
      clear,
      openCart,
      closeCart,
      toggleCart,
    };
  }, [state, hydrated, addItem, removeItem, setQty, clear, openCart, closeCart, toggleCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
