import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORY_LABELS, CATEGORY_ORDER, getProductsByCategory, isCategoryId } from "@/lib/catalog";
import { ProductGrid } from "@/components/shop/ProductGrid";

export function generateStaticParams() {
  return CATEGORY_ORDER.map((category) => ({ category }));
}

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  if (!isCategoryId(category)) return {};
  return {
    title: CATEGORY_LABELS[category],
    description: `Shop ${CATEGORY_LABELS[category].toLowerCase()} at Lucky 8 Vapes. Pickup in Richmond and Cambie, free shipping over $100 CAD.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (!isCategoryId(category)) notFound();

  const products = getProductsByCategory(category);
  const flavours = products.reduce((n, p) => n + p.flavors.length, 0);

  return (
    <>
      <section className="bg-obsidian text-alabaster">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <nav aria-label="Breadcrumb" className="text-xs text-mist">
            <Link href="/" className="focus-ring rounded-sm hover:text-alabaster">
              Home
            </Link>
            <span aria-hidden="true"> / </span>
            <span className="text-alabaster">{CATEGORY_LABELS[category]}</span>
          </nav>
          <h1 className="mt-4 text-4xl font-extrabold uppercase tracking-[0.06em] sm:text-5xl">
            {CATEGORY_LABELS[category]}
          </h1>
          <p className="mt-3 text-sm text-mist">
            <span className="price font-semibold text-alabaster">{products.length}</span> products ·{" "}
            <span className="price font-semibold text-alabaster">{flavours}</span> flavours
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <ProductGrid products={products} />
      </section>
    </>
  );
}
