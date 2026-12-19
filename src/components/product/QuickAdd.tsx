"use client";

import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/catalog-shared";
import { cartLineFor, getDefaultFlavor, isPurchasable } from "@/lib/product-utils";

/** Card quick-add: adds the default (first purchasable) flavour, named on the card. */
export function QuickAdd({ product }: { product: Product }) {
  const { addItem } = useCart();
  const flavor = getDefaultFlavor(product);
  const purchasable = isPurchasable(flavor);

  if (!purchasable) {
    return (
      <span className="rounded-sm border border-line px-2.5 py-2 text-[11px] font-bold uppercase tracking-wider text-muted">
        {flavor.inStock ? "In store" : "Sold out"}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => addItem(cartLineFor(product, flavor))}
      aria-label={`Add ${product.brand ?? ""} ${product.name}, ${flavor.name}, to cart`}
      className="focus-ring rounded-sm bg-obsidian px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-alabaster transition-colors hover:bg-obsidian-800"
    >
      Add
    </button>
  );
}
