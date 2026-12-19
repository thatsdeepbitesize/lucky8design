"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { subscribeToEvent, writeStorage } from "@/lib/browser-store";
import { useModal } from "@/lib/use-modal";
import { MIN_AGE, STORAGE_KEYS } from "@/lib/site";

const AGE_EVENT = "l8:age-change";
const subscribeAge = subscribeToEvent(AGE_EVENT);
/** The <head> boot script / confirm() set html[data-age-ok]. */
const isVerified = () => document.documentElement.hasAttribute("data-age-ok");

/**
 * BC 19+ age verification. Server-rendered visible; the <head> boot script
 * sets html[data-age-ok] for returning visitors so CSS hides it pre-paint.
 * Escape does NOT dismiss — an explicit answer is required.
 */
export function AgeGate() {
  // Server/hydration render: unverified (gate in HTML, CSS hides it if the
  // boot script already flagged <html>). Client snapshot then takes over.
  const verified = useSyncExternalStore(subscribeAge, isVerified, () => false);
  const open = !verified;
  const [denied, setDenied] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useModal(open, dialogRef);

  const confirm = () => {
    writeStorage(STORAGE_KEYS.ageOk, JSON.stringify({ v: 1, at: Date.now() }));
    document.documentElement.setAttribute("data-age-ok", "");
    window.dispatchEvent(new Event(AGE_EVENT));
  };

  if (!open) return null;

  return (
    <div
      data-age-gate
      className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian-900/95 p-4 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="age-gate-title"
        aria-describedby="age-gate-desc"
        tabIndex={-1}
        className="w-full max-w-md rounded-md border border-obsidian-700 bg-obsidian p-8 text-alabaster shadow-2xl focus:outline-none"
      >
        <p className="eyebrow text-gold">Lucky 8 Vapes · British Columbia</p>
        {denied ? (
          <>
            <h2 id="age-gate-title" className="mt-4 text-2xl font-extrabold uppercase tracking-wide">
              Sorry, you can&apos;t enter
            </h2>
            <p id="age-gate-desc" className="mt-3 text-sm leading-relaxed text-mist">
              Vaping products are restricted to adults {MIN_AGE} years of age or older in British Columbia.
              Please come back when you&apos;re of legal age.
            </p>
            <button
              type="button"
              onClick={() => setDenied(false)}
              className="focus-ring mt-6 text-sm font-semibold text-alabaster underline underline-offset-4"
            >
              I answered incorrectly
            </button>
          </>
        ) : (
          <>
            <h2 id="age-gate-title" className="mt-4 text-3xl font-extrabold uppercase tracking-wide">
              Are you {MIN_AGE} or older?
            </h2>
            <p id="age-gate-desc" className="mt-3 text-sm leading-relaxed text-mist">
              You must be {MIN_AGE}+ (British Columbia legal age) to enter this site. Vaping products contain
              nicotine, a highly addictive chemical.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={confirm}
                className="focus-ring rounded-sm bg-gold px-5 py-3 text-sm font-bold uppercase tracking-wider text-obsidian transition-colors hover:bg-gold-600"
              >
                I am {MIN_AGE} or older
              </button>
              <button
                type="button"
                onClick={() => setDenied(true)}
                className="focus-ring rounded-sm border border-obsidian-700 px-5 py-3 text-sm font-bold uppercase tracking-wider text-alabaster transition-colors hover:border-mist"
              >
                I am under {MIN_AGE}
              </button>
            </div>
            <p className="mt-6 text-xs text-mist">
              By entering, you confirm you are of legal age. We remember your answer on this device for 30 days.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
