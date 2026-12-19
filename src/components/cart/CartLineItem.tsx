"use client";

import { useCart } from "@/context/CartContext";
import { formatCAD, type CartLine } from "@/lib/catalog-shared";
import { MAX_LINE_QTY } from "@/lib/site";
import { ProductImage } from "@/components/product/ProductImage";

export function CartLineItem({ line }: { line: CartLine }) {
  const { setQty, removeItem } = useCart();
  const label = `${line.name} — ${line.flavorName}`;

  return (
    <li className="flex gap-4 py-5">
      <ProductImage
        src={line.image}
        alt={label}
        category={line.category}
        sizes="80px"
        compact
        className="h-20 w-20 shrink-0 rounded-sm"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{line.name}</p>
            <p className="truncate text-xs text-mist">{line.flavorName}</p>
          </div>
          <p className="price shrink-0 text-sm font-bold">{formatCAD(line.unitPriceCents * line.qty)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div role="group" aria-label={`Quantity for ${label}`} className="flex items-center rounded-sm border border-obsidian-700">
            <button
              type="button"
              onClick={() => (line.qty <= 1 ? removeItem(line.key) : setQty(line.key, line.qty - 1))}
              aria-label={line.qty <= 1 ? "Remove item" : "Decrease quantity"}
              className="focus-ring h-8 w-8 text-mist hover:text-alabaster"
            >
              −
            </button>
            <span className="price w-8 text-center text-sm font-semibold" aria-live="polite">
              {line.qty}
            </span>
            <button
              type="button"
              onClick={() => setQty(line.key, line.qty + 1)}
              disabled={line.qty >= MAX_LINE_QTY}
              aria-label="Increase quantity"
              className="focus-ring h-8 w-8 text-mist hover:text-alabaster disabled:opacity-40"
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={() => removeItem(line.key)}
            className="focus-ring text-xs font-semibold text-mist underline underline-offset-4 hover:text-alabaster"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
