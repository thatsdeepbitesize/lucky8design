"use client";

import Link from "next/link";
import { useRef } from "react";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/catalog-shared";
import { useModal } from "@/lib/use-modal";

/** Bottom sheet with the shop categories, opened by the dock's Shop tab. */
export function ShopSheet({ onClose }: { onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useModal(true, panelRef, { onEscape: onClose, initialFocusRef: closeRef });

  return (
    <div className="fixed inset-0 z-[90] lg:hidden">
      <div aria-hidden="true" onClick={onClose} className="animate-fade-in absolute inset-0 bg-obsidian-900/70" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-sheet-title"
        className="absolute inset-x-0 bottom-0 rounded-t-md border-t border-obsidian-700 bg-obsidian px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-alabaster"
      >
        <div className="flex items-center justify-between">
          <h2 id="shop-sheet-title" className="text-lg font-extrabold uppercase tracking-[0.14em]">
            Shop
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close shop menu"
            className="focus-ring -mr-2 rounded-sm p-2 text-mist hover:text-alabaster"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <ul className="mt-3 divide-y divide-obsidian-700 border-t border-obsidian-700">
          {CATEGORY_ORDER.map((id) => (
            <li key={id}>
              <Link
                href={`/shop/${id}/`}
                onClick={onClose}
                className="focus-ring flex min-h-14 items-center justify-between text-base font-bold hover:text-gold"
              >
                {CATEGORY_LABELS[id]}
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 text-mist" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
