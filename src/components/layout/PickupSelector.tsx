"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { readStorage, subscribeToEvent, writeStorage } from "@/lib/browser-store";
import { DEFAULT_STORE_ID, STORAGE_KEYS, STORES, type StoreId } from "@/lib/site";

const PICKUP_EVENT = "l8:pickup-change";
const subscribePickup = subscribeToEvent(PICKUP_EVENT);
const isStoreId = (v: string | null): v is StoreId => STORES.some((s) => s.id === v);

function readPickup(): StoreId {
  const saved = readStorage(STORAGE_KEYS.pickupStore);
  return isStoreId(saved) ? saved : DEFAULT_STORE_ID;
}

/** Shared pickup-store preference (header, cart drawer), synced across tabs. */
export function usePickupStore() {
  const storeId = useSyncExternalStore(subscribePickup, readPickup, () => DEFAULT_STORE_ID);

  const select = (id: StoreId) => {
    writeStorage(STORAGE_KEYS.pickupStore, id);
    window.dispatchEvent(new Event(PICKUP_EVENT));
  };

  return { store: STORES.find((s) => s.id === storeId) ?? STORES[0], select };
}

/** Header pickup-location indicator with a small popover to switch stores. */
export function PickupSelector() {
  const { store, select } = usePickupStore();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className="focus-ring flex items-center gap-2 rounded-sm px-2 py-1.5 text-left text-alabaster hover:bg-obsidian-800"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gold" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
        <span className="leading-tight">
          <span className="eyebrow block text-[10px] text-mist">Pickup</span>
          <span className="block text-xs font-semibold">{store.name}</span>
        </span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-3 w-3 text-mist" fill="currentColor">
          <path d="M5 7l5 6 5-6H5Z" />
        </svg>
      </button>

      {open ? (
        <div
          id={menuId}
          role="dialog"
          aria-label="Choose pickup store"
          className="animate-fade-in absolute right-0 top-full z-50 mt-2 w-72 rounded-md border border-obsidian-700 bg-obsidian p-2 shadow-2xl"
        >
          <p className="eyebrow px-3 pb-2 pt-1 text-mist">Choose pickup store</p>
          <ul>
            {STORES.map((s) => {
              const active = s.id === store.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      select(s.id);
                      setOpen(false);
                    }}
                    className={`focus-ring flex w-full items-start gap-3 rounded-sm px-3 py-2.5 text-left hover:bg-obsidian-800 ${
                      active ? "bg-obsidian-800" : ""
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full border ${active ? "border-gold bg-gold" : "border-mist"}`}
                    />
                    <span>
                      <span className="block text-sm font-bold text-alabaster">{s.name}</span>
                      <span className="block text-xs text-mist">
                        {s.address}, {s.city}
                      </span>
                      <span className="price block text-xs text-mist">{s.phone}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
