"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/catalog-shared";
import { hasPurchasable, sortPriceCents } from "@/lib/product-utils";
import { ProductCard } from "@/components/product/ProductCard";
import { SortFilterBar, type SortKey } from "@/components/shop/SortFilterBar";

/** Category grid with client-side sort + "In stock only" (no server round-trips). */
export function ProductGrid({ products }: { products: Product[] }) {
  const [sort, setSort] = useState<SortKey>("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  const visible = useMemo(() => {
    const list = inStockOnly ? products.filter(hasPurchasable) : [...products];
    if (sort === "featured") return list;
    // Unpriced products always sort last, in either direction.
    return list.sort((a, b) => {
      const pa = sortPriceCents(a);
      const pb = sortPriceCents(b);
      if (pa === null && pb === null) return 0;
      if (pa === null) return 1;
      if (pb === null) return -1;
      return sort === "price-asc" ? pa - pb : pb - pa;
    });
  }, [products, sort, inStockOnly]);

  return (
    <div>
      <SortFilterBar
        sort={sort}
        onSort={setSort}
        inStockOnly={inStockOnly}
        onInStockOnly={setInStockOnly}
        shown={visible.length}
        total={products.length}
      />

      {visible.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg font-bold text-ink">Nothing in stock right now</p>
          <p className="mt-1 text-sm text-muted">Try turning off the stock filter.</p>
          <button
            type="button"
            onClick={() => setInStockOnly(false)}
            className="focus-ring mt-5 rounded-sm bg-obsidian px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-alabaster hover:bg-obsidian-800"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {visible.map((p, i) => (
            <li key={p.id}>
              <ProductCard product={p} preload={i < 2} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
