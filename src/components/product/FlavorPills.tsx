"use client";

import { useRef, type KeyboardEvent } from "react";
import type { Flavor } from "@/lib/catalog-shared";

interface FlavorPillsProps {
  flavors: Flavor[];
  selectedSlug: string;
  onSelect: (slug: string) => void;
}

/** Radio-group pills (arrow keys move selection). Sold-out flavours stay selectable. */
export function FlavorPills({ flavors, selectedSlug, onSelect }: FlavorPillsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = flavors.length - 1;
    let next = index;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = index === last ? 0 : index + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = index === 0 ? last : index - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else return;
    e.preventDefault();
    onSelect(flavors[next].slug);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label="Flavour" className="flex flex-wrap gap-2">
      {flavors.map((f, i) => {
        const selected = f.slug === selectedSlug;
        return (
          <button
            key={f.slug}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onSelect(f.slug)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`focus-ring rounded-sm border px-4 py-2.5 text-sm font-semibold transition-colors ${
              selected
                ? "border-obsidian bg-obsidian text-alabaster"
                : "border-line bg-alabaster text-ink hover:border-obsidian"
            } ${!f.inStock && !selected ? "text-muted line-through decoration-muted/60" : ""}`}
          >
            {f.name}
            {!f.inStock ? <span className="sr-only"> (sold out)</span> : null}
          </button>
        );
      })}
    </div>
  );
}
