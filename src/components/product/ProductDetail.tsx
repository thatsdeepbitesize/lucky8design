"use client";

import { useState, useSyncExternalStore } from "react";
import { useCart } from "@/context/CartContext";
import { CATEGORY_LABELS, formatCAD, type Product } from "@/lib/catalog-shared";
import { cartLineFor, getDefaultFlavor, isPurchasable, productTitle } from "@/lib/product-utils";
import { FREE_SHIPPING_THRESHOLD_CENTS } from "@/lib/site";
import { FlavorPills } from "@/components/product/FlavorPills";
import { ProductGallery } from "@/components/product/ProductGallery";
import { QuantityStepper } from "@/components/product/QuantityStepper";

const subscribeHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
const readHash = () => window.location.hash.slice(1);

/** Gallery + flavour selector + quantity + add to cart for one parent product. */
export function ProductDetail({ product }: { product: Product }) {
  const { addItem } = useCart();
  // Deep link: /products/<id>/#<flavor-slug> (read client-side; static-export safe).
  const hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const [picked, setPicked] = useState<string | null>(null);
  const [qty, setQty] = useState(1);

  const bySlug = (slug: string | null) => product.flavors.find((f) => f.slug === slug);
  const flavor = bySlug(picked) ?? bySlug(hash) ?? getDefaultFlavor(product);
  const purchasable = isPurchasable(flavor);
  const title = productTitle(product);

  const onSale =
    flavor.compareAtCents !== null && flavor.priceCents !== null && flavor.compareAtCents > flavor.priceCents;
  const status = !flavor.inStock ? "Sold out" : flavor.priceCents === null ? "Available in store" : "In stock";
  const buttonLabel = purchasable ? "Add to cart" : flavor.inStock ? "In store only" : "Sold out";

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <ProductGallery
        title={title}
        category={product.category}
        flavors={product.flavors}
        selected={flavor}
        fallbackImage={product.image}
        onSelect={setPicked}
      />

      <div>
        <p className="eyebrow text-muted">{CATEGORY_LABELS[product.category]}</p>
        {product.brand ? (
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.16em] text-muted">{product.brand}</p>
        ) : null}
        <h1 className="mt-1 text-3xl font-extrabold leading-tight text-ink sm:text-4xl">{product.name}</h1>
        {product.spec ? <p className="mt-2 text-sm text-muted">{product.spec}</p> : null}

        <div className="mt-6 flex flex-wrap items-baseline gap-3">
          <p className="price text-3xl font-extrabold text-ink">
            {flavor.priceCents !== null ? formatCAD(flavor.priceCents) : "In store"}
          </p>
          {onSale ? (
            <>
              <p className="price text-lg text-muted line-through" aria-label="Regular price">
                {formatCAD(flavor.compareAtCents as number)}
              </p>
              <span className="rounded-sm bg-obsidian px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-gold">
                Sale
              </span>
            </>
          ) : null}
        </div>
        <p className={`mt-2 text-sm font-semibold ${flavor.inStock ? "text-ink" : "text-muted"}`} aria-live="polite">
          {status}
        </p>

        <div className="mt-8">
          <p className="eyebrow mb-3 text-muted">
            Flavour: <span className="text-ink">{flavor.name}</span>
          </p>
          <FlavorPills flavors={product.flavors} selectedSlug={flavor.slug} onSelect={setPicked} />
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <QuantityStepper value={qty} onChange={setQty} disabled={!purchasable} label={`Quantity for ${title}`} />
          <button
            type="button"
            disabled={!purchasable}
            onClick={() => addItem(cartLineFor(product, flavor, qty))}
            className="focus-ring h-12 min-w-48 flex-1 rounded-sm bg-gold px-6 text-sm font-bold uppercase tracking-wider text-obsidian transition-colors hover:bg-gold-600 disabled:cursor-not-allowed disabled:bg-line disabled:text-muted sm:flex-none"
          >
            {buttonLabel}
          </button>
        </div>

        <p className="mt-4 text-sm text-muted">
          Free shipping over{" "}
          <span className="price font-semibold text-ink">{formatCAD(FREE_SHIPPING_THRESHOLD_CENTS)} CAD</span>. Pickup
          in Richmond or Cambie.
        </p>

        {product.description ? (
          <section aria-labelledby="about-heading" className="mt-10 border-t border-line pt-6">
            <h2 id="about-heading" className="eyebrow text-muted">
              About this product
            </h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink">{product.description}</p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
