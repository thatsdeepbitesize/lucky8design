import Link from "next/link";
import { CATEGORY_LABELS, formatCAD, type Product } from "@/lib/catalog-shared";
import { flavorCountLabel, getDefaultFlavor, hasPurchasable, isPurchasable, sortPriceCents } from "@/lib/product-utils";
import { ProductImage } from "@/components/product/ProductImage";
import { QuickAdd } from "@/components/product/QuickAdd";

/** Shared alabaster product card (homepage, category pages, related items). */
export function ProductCard({ product, preload = false }: { product: Product; preload?: boolean }) {
  const flavor = getDefaultFlavor(product);
  const fromCents = sortPriceCents(product);
  const range = product.priceRange;
  const varies = !!range && range.minCents !== range.maxCents;
  const soldOut = !hasPurchasable(product) && product.flavors.every((f) => !f.inStock);
  const href = `/products/${product.id}/`;
  const title = product.brand ? `${product.brand} ${product.name}` : product.name;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-md border border-line bg-alabaster transition-colors hover:border-obsidian">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block">
        <ProductImage
          src={flavor.image ?? product.image}
          alt=""
          category={product.category}
          sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw"
          preload={preload}
        />
        {soldOut ? (
          <span className="absolute left-3 top-3 rounded-sm bg-obsidian px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-alabaster">
            Sold out
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="eyebrow text-muted">{CATEGORY_LABELS[product.category]}</p>
          <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink">
            {flavorCountLabel(product.flavors.length)}
          </span>
        </div>

        {product.brand ? (
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{product.brand}</p>
        ) : null}
        <h3 className={`${product.brand ? "mt-0.5" : "mt-3"} text-base font-extrabold leading-snug text-ink`}>
          <Link href={href} className="focus-ring rounded-sm after:absolute after:inset-0 hover:underline">
            <span className="sr-only">{product.brand ? `${product.brand} ` : ""}</span>
            {product.name}
          </Link>
        </h3>
        {product.spec ? <p className="mt-0.5 text-xs text-muted">{product.spec}</p> : null}

        <div className="mt-auto pt-4">
          {isPurchasable(flavor) && product.flavors.length > 1 ? (
            <p className="mb-2 text-xs text-muted">
              Adds: <span className="font-semibold text-ink">{flavor.name}</span>
            </p>
          ) : null}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <p className="price text-lg font-extrabold text-ink" aria-label={`${title} price`}>
              {fromCents === null ? (
                "In store"
              ) : (
                <>
                  {varies ? <span className="mr-1 text-xs font-semibold text-muted">From</span> : null}
                  {formatCAD(fromCents)}
                </>
              )}
            </p>
            <QuickAdd product={product} />
          </div>
        </div>
      </div>
    </article>
  );
}
