"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { useUi } from "@/context/UiContext";
import type { SearchEntry } from "@/lib/catalog-shared";
import { PickupSelector } from "@/components/layout/PickupSelector";
import { SearchDialog } from "@/components/layout/SearchDialog";

export function HeaderActions({ searchIndex }: { searchIndex: SearchEntry[] }) {
  const { itemCount, hydrated, openCart } = useCart();
  const { searchOpen, openSearch, closeSearch } = useUi();

  // "/" or Ctrl/⌘+K opens search (ignored while typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        if (document.documentElement.hasAttribute("data-scroll-lock")) return; // another modal open
        e.preventDefault();
        openSearch();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openSearch]);

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <button
        type="button"
        onClick={openSearch}
        aria-label="Search products"
        aria-keyshortcuts="/ Control+K Meta+K"
        className="focus-ring hidden items-center gap-3 rounded-sm border border-obsidian-700 px-3 py-2 text-mist hover:border-mist hover:text-alabaster lg:flex lg:min-w-56"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="text-sm">Search products</span>
        <kbd className="ml-auto rounded-sm border border-obsidian-700 px-1.5 text-[10px] font-semibold">/</kbd>
      </button>

      <div className="hidden sm:block">
        <PickupSelector />
      </div>

      <Link
        href="/account"
        aria-label="Account"
        className="focus-ring hidden rounded-sm p-2 text-alabaster hover:text-gold lg:block"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      </Link>

      <button
        type="button"
        onClick={openCart}
        aria-label={hydrated ? `Open cart, ${itemCount} item${itemCount === 1 ? "" : "s"}` : "Open cart"}
        className="focus-ring relative hidden rounded-sm p-2 text-alabaster hover:text-gold lg:block"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
        {hydrated && itemCount > 0 ? (
          <span className="price absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-extrabold text-obsidian">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        ) : null}
      </button>

      {searchOpen ? <SearchDialog entries={searchIndex} onClose={closeSearch} /> : null}
    </div>
  );
}
