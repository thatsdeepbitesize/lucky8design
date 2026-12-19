"use client";

import { useRef } from "react";
import { useCart } from "@/context/CartContext";
import { formatCAD } from "@/lib/catalog-shared";
import { useModal } from "@/lib/use-modal";
import { CartLineItem } from "@/components/cart/CartLineItem";
import { FreeShippingProgress } from "@/components/cart/FreeShippingProgress";
import { usePickupStore } from "@/components/layout/PickupSelector";

/** Slide-out cart drawer (right). Escape / overlay click closes; focus trapped. */
export function CartDrawer() {
  const { isOpen, closeCart, lines, itemCount, subtotalCents } = useCart();
  const { store } = usePickupStore();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useModal(isOpen, panelRef, { onEscape: closeCart, initialFocusRef: closeRef });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[90]">
      <div aria-hidden="true" onClick={closeCart} className="animate-fade-in absolute inset-0 bg-obsidian-900/70" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="animate-drawer-in absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-obsidian text-alabaster shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-obsidian-700 px-6 py-5">
          <h2 id="cart-title" className="text-lg font-extrabold uppercase tracking-[0.14em]">
            Your cart <span className="price text-sm font-semibold text-mist">({itemCount})</span>
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="focus-ring -mr-2 rounded-sm p-2 text-mist hover:text-alabaster"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="border-b border-obsidian-700 px-6 py-4">
          <FreeShippingProgress />
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <span aria-hidden="true" className="text-5xl font-extrabold italic text-gold">
              8
            </span>
            <p className="mt-4 text-base font-bold">Your cart is empty</p>
            <p className="mt-1 text-sm text-mist">Add a few favourites to get started.</p>
            <button
              type="button"
              onClick={closeCart}
              className="focus-ring mt-6 rounded-sm border border-obsidian-700 px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:border-mist"
            >
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-obsidian-700 overflow-y-auto px-6">
              {lines.map((line) => (
                <CartLineItem key={line.key} line={line} />
              ))}
            </ul>
            <footer className="border-t border-obsidian-700 px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow text-mist">Subtotal</span>
                <span className="price text-xl font-extrabold">{formatCAD(subtotalCents)}</span>
              </div>
              <p className="mt-1 text-xs text-mist">
                Taxes calculated at checkout. Pickup: {store.name}, {store.address}.
              </p>
              <button
                type="button"
                disabled
                title="Checkout is not available in this prototype"
                className="mt-4 w-full cursor-not-allowed rounded-sm bg-gold px-5 py-3.5 text-sm font-bold uppercase tracking-wider text-obsidian opacity-60"
              >
                Checkout · Coming soon
              </button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
