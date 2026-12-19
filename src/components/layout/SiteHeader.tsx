import Image from "next/image";
import Link from "next/link";
import { BRAND_LOGO, CATEGORY_LABELS, CATEGORY_ORDER, getSearchIndex } from "@/lib/catalog";
import { HeaderActions } from "@/components/layout/HeaderActions";

export function SiteHeader() {
  const searchIndex = getSearchIndex();

  return (
    <header className="border-b border-obsidian-700 bg-obsidian text-alabaster">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Link href="/" aria-label="Lucky 8 Vapes — home" className="focus-ring flex shrink-0 items-center gap-3 rounded-sm">
          {/* 180×180 source rendered at 40px: crisp up to 4.5× DPR, never upscaled. */}
          <Image
            src={BRAND_LOGO}
            alt=""
            width={40}
            height={40}
            sizes="40px"
            preload
            className="h-9 w-9 object-contain lg:h-10 lg:w-10"
          />
          <span className="text-[15px] font-extrabold uppercase leading-none tracking-[0.2em] sm:text-base">
            Lucky <span className="text-gold">8</span>
            <span className="hidden sm:inline"> Vapes</span>
          </span>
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
