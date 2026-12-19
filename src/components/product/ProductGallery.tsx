"use client";

import type { CategoryId, Flavor } from "@/lib/catalog-shared";
import { ProductImage } from "@/components/product/ProductImage";

interface ProductGalleryProps {
  title: string;
  category: CategoryId;
  flavors: Flavor[];
  selected: Flavor;
  /** Fallback when the selected flavour has no image of its own. */
  fallbackImage: string | null;
  onSelect: (slug: string) => void;
}

/** Large image (or "8" monogram) plus one thumbnail per flavour that has a photo. */
export function ProductGallery({ title, category, flavors, selected, fallbackImage, onSelect }: ProductGalleryProps) {
  const thumbs = flavors.filter((f) => f.image);

  return (
    <div>
      <div className="overflow-hidden rounded-md border border-line">
        <ProductImage
          src={selected.image ?? fallbackImage}
          alt={`${title} — ${selected.name}`}
          category={category}
          sizes="(min-width: 1024px) 45vw, 100vw"
          preload
        />
      </div>
      {thumbs.length > 1 ? (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Flavour images">
          {thumbs.map((f) => (
            <li key={f.slug}>
              <button
                type="button"
                onClick={() => onSelect(f.slug)}
                aria-label={`Show ${f.name}`}
                aria-pressed={f.slug === selected.slug}
                className={`focus-ring block overflow-hidden rounded-sm border-2 ${
                  f.slug === selected.slug ? "border-obsidian" : "border-line hover:border-muted"
                }`}
              >
                <ProductImage src={f.image} alt="" category={category} sizes="72px" compact className="h-[72px] w-[72px]" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
