"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

interface UiContextValue {
  searchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
}

const UiContext = createContext<UiContextValue | null>(null);

/** Shared UI state so the header, mobile dock and account page can open the same search dialog. */
export function UiProvider({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const value = useMemo(() => ({ searchOpen, openSearch, closeSearch }), [searchOpen, openSearch, closeSearch]);
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi(): UiContextValue {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi must be used within <UiProvider>");
  return ctx;
}
