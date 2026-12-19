/**
 * Client-safe product helpers (no JSON import). Shared by server pages and
 * client components for default flavour, sorting and cart-line building.
 */
import type { CartLine, Flavor, Product } from "@/lib/catalog-shared";

type CartLineInput = Omit<CartLine, "qty" | "key"> & { qty?: number };

/** A flavour can be bought online when in stock and priced. */
export const isPurchasable = (f: Flavor): boolean => f.inStock && f.priceCents !== null;

export const hasPurchasable = (p: Product): boolean => p.flavors.some(isPurchasable);

/** First purchasable flavour, else first in stock, else first listed. */
export function getDefaultFlavor(p: Product): Flavor {
  return p.flavors.find(isPurchasable) ?? p.flavors.find((f) => f.inStock) ?? p.flavors[0];
}

/** Sort key: lowest purchasable price, else lowest known price, else null. */
export function sortPriceCents(p: Product): number | null {
  const buyable = p.flavors.filter(isPurchasable).map((f) => f.priceCents as number);
  if (buyable.length) return Math.min(...buyable);
  const known = p.flavors.map((f) => f.priceCents).filter((c): c is number => c !== null);
  return known.length ? Math.min(...known) : null;
}

export function flavorCountLabel(n: number): string {
  return `${n} flavour${n === 1 ? "" : "s"}`;
}

export function productTitle(p: Pick<Product, "brand" | "name">): string {
  return p.brand ? `${p.brand} ${p.name}` : p.name;
}

/** Build the cart payload for one flavour (must be purchasable). */
export function cartLineFor(product: Product, flavor: Flavor, qty = 1): CartLineInput {
  if (flavor.priceCents === null) throw new Error(`Flavour ${flavor.key} has no price`);
  return {
    productId: product.id,
    flavorSlug: flavor.slug,
    name: productTitle(product),
    flavorName: flavor.name,
    category: product.category,
    image: flavor.image ?? product.image,
    unitPriceCents: flavor.priceCents,
    qty,
  };
}
