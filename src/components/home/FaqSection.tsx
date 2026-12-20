import Link from "next/link";
import { buildFaqJsonLd, FAQS } from "@/lib/faq";
import { CONTACT_EMAIL, STORES } from "@/lib/site";

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-0.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Two-column FAQ: sticky intro + contact card, native <details> accordion, FAQPage JSON-LD. */
export function FaqSection() {
  const jsonLd = JSON.stringify(buildFaqJsonLd()).replace(/</g, "\\u003c");
  const ctaClass =
    "group/cta focus-ring mt-4 inline-flex items-center gap-2 rounded-sm text-sm font-bold text-ink underline decoration-line decoration-2 underline-offset-4 transition-colors hover:decoration-ink";

  return (
    <section id="faq" aria-labelledby="faq-heading" className="border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div className="lg:sticky lg:top-44 lg:self-start">
            <p className="eyebrow text-muted">FAQ</p>
            <h2
              id="faq-heading"
              className="mt-3 text-3xl font-extrabold uppercase leading-[1.1] tracking-[0.06em] text-ink sm:text-4xl"
            >
              Good to know
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
              Quick answers on products, shipping, rewards and same-day delivery. Can&apos;t find yours? Talk to a
              real person at the counter.
            </p>

            <div id="faq-contact" className="mt-8 hidden rounded-md bg-obsidian p-6 text-alabaster lg:block">
              <ContactCard />
            </div>
          </div>

          <div>
            <div className="border-t border-line">
              {FAQS.map((f, i) => (
                <details key={f.id} name="faq" className="faq-item group border-b border-line">
                  <summary className="focus-ring flex min-h-16 cursor-pointer list-none items-center gap-4 py-5 pr-1 [&::-webkit-details-marker]:hidden">
                    <span
                      aria-hidden="true"
                      className="price w-8 shrink-0 text-xs font-bold tracking-[0.18em] text-muted transition-colors group-open:text-ink"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-base font-bold leading-snug text-ink sm:text-lg">{f.question}</span>
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors duration-200 group-open:border-gold group-open:bg-gold group-hover:border-ink group-open:group-hover:border-gold"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4 transition-transform duration-200 group-open:rotate-45"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      >
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </span>
                  </summary>
                  <div className="faq-answer border-l-2 border-gold py-1 pb-6 pl-5 sm:ml-12">
                    <p className="max-w-2xl text-base leading-relaxed text-muted">{f.answer}</p>
                    {f.cta.external ? (
                      <a href={f.cta.href} target="_blank" rel="noopener noreferrer" className={ctaClass}>
                        {f.cta.label}
                        <Arrow />
                      </a>
                    ) : f.cta.href.startsWith("#") ? (
                      <a href={f.cta.href} className={ctaClass}>
                        {f.cta.label}
                        <Arrow />
                      </a>
                    ) : (
                      <Link href={f.cta.href} className={ctaClass}>
                        {f.cta.label}
                        <Arrow />
                      </Link>
                    )}
                  </div>
                </details>
              ))}
            </div>

            <div className="mt-10 rounded-md bg-obsidian p-6 text-alabaster lg:hidden">
              <ContactCard />
            </div>
          </div>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </section>
  );
}

function ContactCard() {
  return (
    <>
      <p className="eyebrow text-gold">Need help?</p>
      <p className="mt-3 text-sm leading-relaxed text-mist">
        Reach out by email or call the store nearest you.
      </p>
      <a
        href={`mailto:${CONTACT_EMAIL}`}
        className="focus-ring mt-4 inline-block rounded-sm text-base font-bold underline decoration-obsidian-700 underline-offset-4 hover:decoration-gold"
      >
        {CONTACT_EMAIL}
      </a>
      <ul className="mt-5 divide-y divide-obsidian-700 border-t border-obsidian-700">
        {STORES.map((s) => (
          <li key={s.id} className="flex items-baseline justify-between gap-4 py-3">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.12em]">{s.name}</p>
              <p className="text-xs text-mist">{s.address}</p>
            </div>
            <a
              href={`tel:${s.phone.replace(/\D/g, "")}`}
              className="price focus-ring rounded-sm text-sm font-bold underline decoration-obsidian-700 underline-offset-4 hover:decoration-gold"
            >
              {s.phone}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
