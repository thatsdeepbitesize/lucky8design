import Image from "next/image";
import { CATEGORY_LABELS, type CategoryId } from "@/lib/catalog-shared";

interface ProductImageProps {
  src: string | null;
  alt: string;
  category?: CategoryId;
  /** CSS `sizes` hint for responsive images. */
  sizes?: string;
  className?: string;
  /** Compact mode for thumbnails (hides the category caption). */
  compact?: boolean;
  preload?: boolean;
}

/**
 * Local product image (square, contained) with an obsidian/gold "8" monogram
 * fallback when the scraped listing has no image. Never hotlinks.
 */
export function ProductImage({
  src,
  alt,
  category,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  className = "",
  compact = false,
  preload = false,
}: ProductImageProps) {
  const isLocal = !!src && (src.startsWith("/products/") || src.startsWith("/brand/"));

  if (!isLocal) {
    return (
      <div
        role="img"
        aria-label={`${alt} — image coming soon`}
        className={`relative flex aspect-square flex-col items-center justify-center overflow-hidden bg-obsidian ${className}`}
      >
        <div className="absolute inset-[6%] rounded-sm border border-gold/40" aria-hidden="true" />
        <span
          aria-hidden="true"
          className={`font-extrabold italic leading-none text-gold ${compact ? "text-2xl" : "text-6xl"}`}
        >
          8
        </span>
        {!compact && category ? (
          <span aria-hidden="true" className="eyebrow mt-3 text-mist">
            {CATEGORY_LABELS[category]}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`relative aspect-square overflow-hidden bg-white ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} preload={preload} className="object-contain p-[6%]" />
    </div>
  );
}
