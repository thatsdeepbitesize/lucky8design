import Link from "next/link";
import { getCatalog, getCategories, getFeaturedProducts } from "@/lib/catalog";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FaqSection } from "@/components/home/FaqSection";
import { PickupStrip } from "@/components/home/PickupStrip";
import { StoreLocations } from "@/components/home/StoreLocations";
import { ProductCard } from "@/components/product/ProductCard";

export default function Home() {
  const productCount = getCatalog().length;
  const flavourCount = getCategories().reduce((n, c) => n + c.listingCount, 0);
  const featured = getFeaturedProducts(2);

  return (
    <>
      <section className="bg-obsidian text-alabaster">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <p className="eyebrow text-gold">Richmond · Cambie · BC</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold uppercase leading-[1.05] tracking-[0.04em] sm:text-6xl">
            Vancouver&apos;s vape counter, online.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-mist">
            Disposables, nic salt, freebase and pods from the brands you know.{" "}
            <span className="price font-semibold text-alabaster">{productCount}</span> products in{" "}
            <span className="price font-semibold text-alabaster">{flavourCount}</span> flavours, ready for pickup in
            Richmond and Cambie.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/shop/disposables/"
              className="focus-ring rounded-sm bg-gold px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-obsidian transition-colors hover:bg-gold-600"
            >
              Shop Disposables
            </Link>
            <a
              href="#featured"
              className="focus-ring rounded-sm border border-obsidian-700 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-alabaster transition-colors hover:border-mist"
            >
              Browse All
            </a>
          </div>
        </div>
        <PickupStrip />
      </section>

      <CategoryShowcase />

      <section id="featured" aria-labelledby="featured-heading" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
          <h2 id="featured-heading" className="text-xl font-extrabold uppercase tracking-[0.14em]">
            Featured
          </h2>
          <p className="eyebrow text-muted">{featured.length} picks</p>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {featured.map((p, i) => (
            <li key={p.id}>
              <ProductCard product={p} preload={i < 2} />
            </li>
          ))}
        </ul>
      </section>

      <FaqSection />

      <StoreLocations />
    </>
  );
}
