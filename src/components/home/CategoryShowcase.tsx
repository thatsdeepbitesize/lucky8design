import Link from "next/link";
import { getCategories, getCategoryCover } from "@/lib/catalog";
import { flavorCountLabel } from "@/lib/product-utils";
import { ProductImage } from "@/components/product/ProductImage";

/** Four category tiles: real product photo, name, flavour count, arrow. */
export function CategoryShowcase() {
  const categories = getCategories();

  return (
    <section aria-labelledby="categories-heading" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
        <h2 id="categories-heading" className="text-xl font-extrabold uppercase tracking-[0.14em]">
          Shop by category
        </h2>
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        {categories.map((c) => (
          <li key={c.id}>
            <Link
              href={`/shop/${c.id}/`}
              className="focus-ring group block overflow-hidden rounded-md border border-line bg-alabaster transition-colors hover:border-obsidian"
            >
              <ProductImage
                src={getCategoryCover(c.id)}
                alt=""
                category={c.id}
                sizes="(min-width: 1024px) 22vw, 46vw"
              />
              <div className="flex items-end justify-between gap-2 p-4">
                <div>
                  <p className="text-base font-extrabold uppercase tracking-[0.08em] text-ink">{c.name}</p>
                  <p className="mt-0.5 text-xs text-muted">{flavorCountLabel(c.listingCount)}</p>
                </div>
                <span
                  aria-hidden="true"
                  className="text-lg font-bold text-ink transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
