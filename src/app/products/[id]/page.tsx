import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORY_LABELS, getCatalog, getProduct, getRelatedProducts } from "@/lib/catalog";
import { productTitle } from "@/lib/product-utils";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductDetail } from "@/components/product/ProductDetail";

export function generateStaticParams() {
  return getCatalog().map((p) => ({ id: p.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) return {};
  return {
    title: productTitle(product),
    description: product.description ?? `${productTitle(product)} at Lucky 8 Vapes.`,
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  const related = getRelatedProducts(product, 4);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <Link href="/" className="focus-ring rounded-sm hover:text-ink">
            Home
          </Link>
          <span aria-hidden="true"> / </span>
          <Link href={`/shop/${product.category}/`} className="focus-ring rounded-sm hover:text-ink">
            {CATEGORY_LABELS[product.category]}
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-ink">{productTitle(product)}</span>
        </nav>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <ProductDetail product={product} />
      </section>

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="border-t border-line">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <h2 id="related-heading" className="text-xl font-extrabold uppercase tracking-[0.14em]">
              More {CATEGORY_LABELS[product.category]}
            </h2>
            <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
              {related.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
