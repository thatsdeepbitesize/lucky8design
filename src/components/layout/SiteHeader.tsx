import Image from "next/image";
import Link from "next/link";
import { CATEGORY_LABELS, CATEGORY_ORDER, getSearchIndex } from "@/lib/catalog";
import { HeaderActions } from "@/components/layout/HeaderActions";
import { BRAND_WORDMARK } from "@/lib/site";

export function SiteHeader() {
  const searchIndex = getSearchIndex();

  return (
    <header className="border-b border-obsidian-700 bg-obsidian text-alabaster">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Link
          href="/"
          aria-label="Lucky 8 Vapes — home"
          className="focus-ring flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm"
        >
          <Image
            src={BRAND_WORDMARK.src}
            alt="Lucky 8 Vapes"
            width={BRAND_WORDMARK.width}
            height={BRAND_WORDMARK.height}
            sizes="(min-width: 1024px) 222px, (min-width: 640px) 200px, 155px"
            preload
            className="h-7 w-auto sm:h-9 lg:h-10"
          />
        </Link>

        <nav aria-label="Shop categories" className="hidden flex-1 lg:block">
          <ul className="flex items-center gap-7">
            {CATEGORY_ORDER.map((id) => (
              <li key={id}>
                <Link
                  href={`/shop/${id}`}
                  className="focus-ring rounded-sm text-[13px] font-semibold uppercase tracking-[0.12em] text-mist transition-colors hover:text-alabaster"
                >
                  {CATEGORY_LABELS[id]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto">
          <HeaderActions searchIndex={searchIndex} />
        </div>
      </div>

      <nav aria-label="Shop categories (mobile)" className="border-t border-obsidian-700 lg:hidden">
        <ul className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 py-2.5 sm:px-6">
          {CATEGORY_ORDER.map((id) => (
            <li key={id} className="shrink-0">
              <Link
                href={`/shop/${id}`}
                className="focus-ring rounded-sm text-xs font-semibold uppercase tracking-[0.12em] text-mist hover:text-alabaster"
              >
                {CATEGORY_LABELS[id]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
