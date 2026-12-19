/**
 * Server-side catalog helper: normalises src/data/lucky8-scraped.json once.
 *  - strips [Category] prefixes and remote URLs (no hotlinking)
 *  - fixes awkward scraped parent names (brand / name / spec split)
 *  - converts prices to integer cents
 *  - keeps every listing; image-less flavours fall back to the monogram
 */
import raw from "@/data/lucky8-scraped.json";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  isCategoryId,
  stripBracketPrefix,
  toCents,
  type CategoryId,
  type Flavor,
  type Product,
  type SearchEntry,
} from "@/lib/catalog-shared";

export * from "@/lib/catalog-shared";

interface RawFlavor {
  name: string;
  slug: string;
  title?: string;
  size?: string | null;
  pack?: string | null;
  price: number | null;
  compareAtPrice: number | null;
  inStock: boolean;
  sku: string | null;
  image: string | null;
}

interface RawProduct {
  id: string;
  category: string;
  name: string;
  size: string | null;
  pack: string | null;
  image: string | null;
  description: string | null;
  flavors: RawFlavor[];
}

/** Display overrides for scraped parent names that read poorly. */
const NAME_OVERRIDES: Record<string, { brand: string | null; name: string; spec?: string }> = {
  "vape-pods-level-x-g2-flavour-beast-pod-2-10ml": {
    brand: "Level X",
    name: "Flavour Beast G2 Pod",
    spec: "2 mL pod + 10 mL refill",
  },
  "disposables-flavour-beast-beast-mode-max-3": { brand: "Flavour Beast", name: "Beast Mode Max 3" },
};

/** Known brand prefixes, longest first, used to split "Brand Line". */
const BRANDS = [
  "All Day Vapor",
  "Flavour Beast",
  "Cloud Remedy",
  "12 Monkeys",
  "Elfbar",
  "Level X",
  "RELX",
  "ALLO",
  "Beco",
  "Dojo",
];

const LOCAL_IMAGE = /^\/(products|brand)\/[\w\-./]+\.(jpe?g|png|webp|avif|gif|svg)$/i;

function localImage(path: string | null | undefined): string | null {
  return path && LOCAL_IMAGE.test(path) ? path : null;
}

function splitBrand(name: string): { brand: string | null; name: string } {
  const brand = BRANDS.find((b) => name.toLowerCase().startsWith(`${b.toLowerCase()} `));
  if (!brand) return { brand: null, name };
  const rest = name.slice(brand.length).trim();
  // "ALLO Salt" / "12 Monkeys Salt" read better whole than as brand + "Salt".
  return rest && !/^salt$/i.test(rest) ? { brand, name: rest } : { brand: null, name };
}

function specFor(size: string | null, pack: string | null): string | null {
  const parts: string[] = [];
  if (size) parts.push(size.replace(/(\d)\s*ml$/i, "$1 mL"));
  const packN = pack ? parseInt(pack, 10) : NaN;
  if (Number.isFinite(packN) && packN > 1) parts.push(`${packN}-pack`);
  return parts.length ? parts.join(" · ") : null;
}

function cleanDescription(text: string | null): string | null {
  if (!text) return null;
  const cleaned = text
    // Drop the youth-protection "HIDDEN" boilerplate sentence(s).
    .replace(/^For the protection of youth[\s\S]*?live chat( feature)?\.\s*/i, "")
    .replace(/\bdisctinct\b/gi, "distinct")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return null;
  if (cleaned.length <= 220) return cleaned;
  const cut = cleaned.slice(0, 220);
  const lastStop = cut.lastIndexOf(". ");
  return lastStop > 120 ? cut.slice(0, lastStop + 1) : `${cut.replace(/\s+\S*$/, "")}…`;
}

function normaliseProduct(p: RawProduct): Product | null {
  if (!isCategoryId(p.category)) return null;
  const category: CategoryId = p.category;
  const baseName = stripBracketPrefix(p.name);
  const override = NAME_OVERRIDES[p.id];
  const { brand, name } = override ?? splitBrand(baseName);

  const flavors: Flavor[] = p.flavors.map((f) => ({
    key: `${p.id}:${f.slug}`,
    name: stripBracketPrefix(f.name),
    slug: f.slug,
    image: localImage(f.image),
    priceCents: toCents(f.price),
    compareAtCents: toCents(f.compareAtPrice),
    inStock: Boolean(f.inStock),
    sku: f.sku ?? null,
  }));

  const prices = flavors.map((f) => f.priceCents).filter((c): c is number => c !== null);

  return {
    id: p.id,
    category,
    name,
    brand,
    spec: override?.spec ?? specFor(p.size, p.pack),
    image: localImage(p.image) ?? flavors.find((f) => f.image)?.image ?? null,
    description: cleanDescription(p.description),
    priceRange: prices.length ? { minCents: Math.min(...prices), maxCents: Math.max(...prices) } : null,
    flavors,
  };
}

let cache: Product[] | null = null;

export function getCatalog(): Product[] {
  if (!cache) {
    cache = (raw.products as RawProduct[])
      .map(normaliseProduct)
      .filter((p): p is Product => p !== null);
  }
  return cache;
}

export function getProduct(id: string): Product | undefined {
  return getCatalog().find((p) => p.id === id);
}

export function getProductsByCategory(category: CategoryId): Product[] {
  return getCatalog().filter((p) => p.category === category);
}

export function getCategories(): { id: CategoryId; name: string; productCount: number; listingCount: number }[] {
  const products = getCatalog();
  return CATEGORY_ORDER.map((id) => {
    const inCat = products.filter((p) => p.category === id);
    return {
      id,
      name: CATEGORY_LABELS[id],
      productCount: inCat.length,
      listingCount: inCat.reduce((n, p) => n + p.flavors.length, 0),
    };
  });
}

/** Compact, client-safe search index (one entry per flavour listing). */
export function getSearchIndex(): SearchEntry[] {
  return getCatalog().flatMap((p) =>
    p.flavors.map((f) => ({
      key: f.key,
      productId: p.id,
      name: p.name,
      brand: p.brand,
      flavor: f.name,
      category: p.category,
      image: f.image ?? p.image,
      priceCents: f.priceCents,
      inStock: f.inStock,
      haystack: [p.brand, p.name, f.name, CATEGORY_LABELS[p.category], p.spec]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    })),
  );
}

export const BRAND_LOGO = localImage(raw.brand.logo) ?? "/brand/lucky8-logo.png";

const brandKey = (p: Product) => (p.brand ?? p.name.split(" ")[0]).toLowerCase();

/**
 * Deterministic featured picks: 2 per category with a real image and at least
 * one purchasable flavour. Most flavours first; second pick prefers another brand.
 */
export function getFeaturedProducts(perCategory = 2): Product[] {
  return CATEGORY_ORDER.flatMap((id) => {
    const candidates = getProductsByCategory(id)
      .filter((p) => p.image !== null && p.flavors.some((f) => f.inStock && f.priceCents !== null))
      .sort((a, b) => b.flavors.length - a.flavors.length); // stable: ties keep catalog order
    const picked: Product[] = [];
    for (const p of candidates) {
      if (picked.length >= perCategory) break;
      if (picked.every((q) => brandKey(q) !== brandKey(p))) picked.push(p);
    }
    for (const p of candidates) {
      if (picked.length >= perCategory) break;
      if (!picked.includes(p)) picked.push(p);
    }
    return picked;
  });
}

/** First real local image in a category (for homepage tiles), or null. */
export function getCategoryCover(category: CategoryId): string | null {
  return getProductsByCategory(category).find((p) => p.image)?.image ?? null;
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return getProductsByCategory(product.category)
    .filter((p) => p.id !== product.id)
    .slice(0, limit);
}
