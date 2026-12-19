import { STORES } from "@/lib/site";

/** Slim pickup strip under the hero. Restrained: text only, hairline dividers. */
export function PickupStrip() {
  return (
    <div className="border-t border-obsidian-700 bg-obsidian-800 text-alabaster">
      <ul className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3.5 text-sm sm:flex-row sm:items-center sm:gap-8 sm:px-6 lg:px-8">
        <li className="eyebrow text-gold">Pickup</li>
        {STORES.map((s) => (
          <li key={s.id} className="flex flex-wrap items-baseline gap-x-2">
            <a href="#locations" className="focus-ring rounded-sm font-bold hover:underline">
              {s.name}
            </a>
            <span className="text-mist">
              {s.address}, {s.city.split(",")[0]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
