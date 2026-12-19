"use client";

import Link from "next/link";
import type { Ref } from "react";
import { CATEGORY_LABELS, formatCAD, type SearchEntry } from "@/lib/catalog-shared";
import { ProductImage } from "@/components/product/ProductImage";

interface SearchResultRowProps {
  entry: SearchEntry;
  id: string;
  active: boolean;
  linkRef: Ref<HTMLAnchorElement>;
  onHover: () => void;
  onSelect: () => void;
}

export function SearchResultRow({ entry, id, active, linkRef, onHover, onSelect }: SearchResultRowProps) {
  return (
    <li id={id} role="option" aria-selected={active}>
      <Link
        ref={linkRef}
        href={`/products/${entry.productId}`}
        onClick={onSelect}
        onMouseEnter={onHover}
        tabIndex={-1}
        className={`flex items-center gap-4 px-5 py-3 ${active ? "bg-obsidian-800" : ""}`}
      >
        <ProductImage
          src={entry.image}
          alt=""
          category={entry.category}
          sizes="48px"
          compact
          className="h-12 w-12 shrink-0 rounded-sm"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">
            {entry.brand ? `${entry.brand} ` : ""}
            {entry.name}
          </span>
          <span className="block truncate text-xs text-mist">
            {entry.flavor} · {CATEGORY_LABELS[entry.category]}
            {entry.inStock ? "" : " · Sold out"}
          </span>
        </span>
        <span className="price shrink-0 text-sm font-semibold">
          {entry.priceCents !== null ? formatCAD(entry.priceCents) : "In store"}
        </span>
      </Link>
    </li>
  );
}
