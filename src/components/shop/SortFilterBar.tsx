"use client";

import { useId } from "react";

export type SortKey = "featured" | "price-asc" | "price-desc";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

interface SortFilterBarProps {
  sort: SortKey;
  onSort: (key: SortKey) => void;
  inStockOnly: boolean;
  onInStockOnly: (value: boolean) => void;
  shown: number;
  total: number;
}

export function SortFilterBar({ sort, onSort, inStockOnly, onInStockOnly, shown, total }: SortFilterBarProps) {
  const selectId = useId();

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
      <p className="text-sm text-muted" aria-live="polite">
        Showing <span className="price font-bold text-ink">{shown}</span> of{" "}
        <span className="price font-bold text-ink">{total}</span> products
      </p>

      <div className="flex flex-wrap items-center gap-5">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-ink">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockOnly(e.target.checked)}
            className="focus-ring h-4 w-4 cursor-pointer accent-obsidian"
          />
          In stock only
        </label>

        <div className="flex items-center gap-2">
          <label htmlFor={selectId} className="eyebrow text-muted">
            Sort
          </label>
          <select
            id={selectId}
            value={sort}
            onChange={(e) => onSort(e.target.value as SortKey)}
            className="focus-ring cursor-pointer rounded-sm border border-line bg-alabaster px-3 py-2 text-sm font-semibold text-ink"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
