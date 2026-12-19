import { HEALTH_WARNING, HEALTH_WARNING_SOURCE } from "@/lib/site";

/** Non-dismissable Health Canada warning + shipping notice (sticky via parent). */
export function ComplianceBar() {
  return (
    <div className="bg-alabaster text-obsidian">
      <p
        role="note"
        aria-label="Health warning"
        className="border-b-2 border-obsidian px-4 py-2 text-center text-[13px] font-extrabold leading-snug sm:text-sm"
      >
        {HEALTH_WARNING} <span className="whitespace-nowrap">{HEALTH_WARNING_SOURCE}.</span>
      </p>
      <p className="bg-obsidian-900 px-4 py-1.5 text-center text-xs font-medium text-mist">
        <span className="price text-gold">Free shipping</span> on orders over{" "}
        <span className="price font-semibold text-alabaster">$100 CAD</span>
        <span className="hidden sm:inline"> · Pickup in Richmond &amp; Cambie</span>
      </p>
    </div>
  );
}
