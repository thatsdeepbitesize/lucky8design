import { STORES } from "@/lib/site";

/** Obsidian locations band with both stores, addresses and phone numbers. */
export function StoreLocations() {
  return (
    <section id="locations" aria-labelledby="locations-heading" className="bg-obsidian text-alabaster">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="eyebrow text-gold">Visit us</p>
        <h2 id="locations-heading" className="mt-3 text-3xl font-extrabold uppercase tracking-[0.06em] sm:text-4xl">
          Two stores. One counter.
        </h2>
        <div className="mt-10 grid gap-px overflow-hidden rounded-md border border-obsidian-700 bg-obsidian-700 md:grid-cols-2">
          {STORES.map((s) => (
            <address key={s.id} className="bg-obsidian p-8 not-italic">
              <p className="text-2xl font-extrabold uppercase tracking-[0.1em]">{s.name}</p>
              <p className="mt-4 text-base">{s.address}</p>
              <p className="text-base text-mist">{s.city}</p>
              <a
                href={`tel:${s.phone.replace(/\D/g, "")}`}
                className="price focus-ring mt-4 inline-block rounded-sm text-lg font-bold underline decoration-obsidian-700 underline-offset-4 hover:decoration-gold"
              >
                {s.phone}
              </a>
            </address>
          ))}
        </div>
      </div>
    </section>
  );
}
