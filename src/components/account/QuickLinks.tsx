"use client";

import { useCart } from "@/context/CartContext";
import { useUi } from "@/context/UiContext";

const rowLink =
  "focus-ring group flex min-h-14 w-full items-center justify-between gap-3 rounded-sm px-1 text-left text-sm font-bold text-ink hover:text-muted";

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

/** Text-row quick links (no icon boxes, per DESIGN.md). */
export function QuickLinks() {
  const { openCart, itemCount, hydrated } = useCart();
  const { openSearch } = useUi();

  return (
    <section
      aria-labelledby="quick-heading"
      className="rounded-md border border-line bg-alabaster p-6 sm:p-8"
    >
      <h2 id="quick-heading" className="text-lg font-extrabold uppercase tracking-[0.14em] text-ink">
        Quick links
      </h2>
      <ul className="mt-3 grid divide-y divide-line sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0">
        <li className="sm:border-b sm:border-line">
          <a href="#orders" className={rowLink}>
            Track Orders
            <Chevron />
          </a>
        </li>
        <li className="sm:border-b sm:border-line">
          <span className="flex min-h-14 items-center px-1 text-sm font-bold text-muted">
            Favorites <span className="eyebrow ml-2">Coming soon</span>
          </span>
        </li>
        <li>
          <button type="button" onClick={openSearch} className={rowLink}>
            Search Products
            <Chevron />
          </button>
        </li>
        <li>
          <button type="button" onClick={openCart} className={rowLink}>
            <span>
              Shopping Bag
              {hydrated && itemCount > 0 ? <span className="price ml-2 text-muted">({itemCount})</span> : null}
            </span>
            <Chevron />
          </button>
        </li>
      </ul>
    </section>
  );
}
