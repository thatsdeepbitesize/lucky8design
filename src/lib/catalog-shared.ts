/**
 * Client-safe catalog types & pure helpers (no JSON import here, so client
 * bundles never pull in the full scraped dataset).
 */

export type CategoryId = "disposables" | "nic-salt" | "freebase" | "vape-pods";

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  disposables: "Disposables",
  "nic-salt": "Nic Salt",
  freebase: "Freebase",
  "vape-pods": "Vape Pods",
};

export const CATEGORY_ORDER: readonly CategoryId[] = ["disposables", "nic-salt", "freebase", "vape-pods"];

export function isCategoryId(value: string): value is CategoryId {
  return (CATEGORY_ORDER as readonly string[]).includes(value);
}

export interface Flavor {
  /** Stable key: `${productId}:${slug}` */
  key: string;
  name: string;
  slug: string;
  /** Local image path under /products/, or null → monogram fallback. */
  image: string | null;
  /** Integer cents; null = price unavailable (not purchasable online). */
  priceCents: number | null;
  compareAtCents: number | null;
  inStock: boolean;
  sku: string | null;
}

export interface Product {
  id: string;
  category: CategoryId;
  /** Display name (no brand repetition, no [Category] tag). */
  name: string;
  brand: string | null;
  /** Human spec line e.g. "30 mL", "3-pack", "2 mL pod + 10 mL refill". */
  spec: string | null;
  image: string | null;
  description: string | null;
  priceRange: { minCents: number; maxCents: number } | null;
  flavors: Flavor[];
}

export interface CartLine {
  key: string;
  productId: string;
  flavorSlug: string;
  name: string;
  flavorName: string;
  category: CategoryId;
  image: string | null;
  unitPriceCents: number;
  qty: number;
}

export interface SearchEntry {
  key: string;
  productId: string;
  name: string;
  brand: string | null;
  flavor: string;
  category: CategoryId;
  image: string | null;
  priceCents: number | null;
  inStock: boolean;
  /** Lowercased haystack for instant client filtering. */
  haystack: string;
}

const cadFormatter = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  currencyDisplay: "narrowSymbol",
  minimumFractionDigits: 2,
});

/** 2047 → "$20.47" */
export function formatCAD(cents: number): string {
  return cadFormatter.format(cents / 100);
}

export function toCents(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? Math.round(value * 100) : null;
}

/** Defensive: strip any leading "[Category]" tag. */
export function stripBracketPrefix(value: string): string {
  return value.replace(/^\s*\[[^\]]*\]\s*/, "").trim();
}

export function displayTitle(product: Pick<Product, "brand" | "name">): string {
  return product.brand ? `${product.brand} ${product.name}` : product.name;
}
