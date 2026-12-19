"use client";

import { useCart } from "@/context/CartContext";
import { formatCAD } from "@/lib/catalog-shared";

export function FreeShippingProgress() {
  const { subtotalCents, remainingForFreeShippingCents, freeShippingProgress, qualifiesForFreeShipping, freeShippingThresholdCents } =
    useCart();
  const pct = Math.round(freeShippingProgress * 100);

  return (
    <div>
      <p className="text-sm text-alabaster" aria-live="polite">
        {qualifiesForFreeShipping ? (
          <>
            <span className="font-bold text-gold">You&apos;ve unlocked free shipping.</span>
          </>
        ) : (
          <>
            You&apos;re <span className="price font-bold text-gold">{formatCAD(remainingForFreeShippingCents)}</span> away
            from free shipping.
          </>
        )}
      </p>
      <div
        role="progressbar"
        aria-label="Progress toward free shipping"
        aria-valuemin={0}
        aria-valuemax={freeShippingThresholdCents / 100}
        aria-valuenow={Math.min(subtotalCents, freeShippingThresholdCents) / 100}
        aria-valuetext={`${pct}% of ${formatCAD(freeShippingThresholdCents)}`}
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-obsidian-700"
      >
        <div className="h-full rounded-full bg-gold transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
