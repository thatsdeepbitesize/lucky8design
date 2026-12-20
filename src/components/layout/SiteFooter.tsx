import Image from "next/image";
import Link from "next/link";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/catalog-shared";
import { BRAND_WORDMARK, HEALTH_WARNING, HEALTH_WARNING_SOURCE, MIN_AGE, STORES } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-obsidian pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-alabaster lg:pb-0">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Image
            src={BRAND_WORDMARK.src}
            alt="Lucky 8 Vapes"
            width={BRAND_WORDMARK.width}
            height={BRAND_WORDMARK.height}
            sizes="(min-width: 640px) 200px, 155px"
            className="h-7 w-auto sm:h-9"
          />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-mist">
            Vancouver&apos;s trusted vape shop. Adults {MIN_AGE}+ only. Pick up in Richmond or Cambie, or get free
            shipping over <span className="price">$100</span>.
          </p>
          <nav aria-label="Footer categories" className="mt-6">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {CATEGORY_ORDER.map((id) => (
                <li key={id}>
                  <Link href={`/shop/${id}`} className="focus-ring rounded-sm text-sm text-mist hover:text-alabaster">
                    {CATEGORY_LABELS[id]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {STORES.map((s) => (
          <address key={s.id} className="not-italic">
            <p className="eyebrow text-gold">{s.name}</p>
            <p className="mt-3 text-sm">{s.address}</p>
            <p className="text-sm text-mist">{s.city}</p>
            <a
              href={`tel:${s.phone.replace(/\D/g, "")}`}
              className="price focus-ring mt-2 inline-block rounded-sm text-sm text-mist hover:text-alabaster"
            >
              {s.phone}
            </a>
          </address>
        ))}
      </div>

      <div className="border-t border-obsidian-700">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-mist sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p className="font-semibold text-alabaster">
            {HEALTH_WARNING} {HEALTH_WARNING_SOURCE}.
          </p>
          <p>Staging prototype · Not indexed</p>
        </div>
      </div>
    </footer>
  );
}
