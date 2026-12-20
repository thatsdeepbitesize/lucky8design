"use client";

import { useSyncExternalStore } from "react";
import { readStorage, subscribeToEvent, writeStorage } from "@/lib/browser-store";
import { DEMO_MEMBER_EMAIL, STORAGE_KEYS } from "@/lib/site";

/**
 * Simulated (staging) account state. Lives only in this browser's localStorage:
 * no server, no authentication, no real customer data.
 */
export interface AccountState {
  signedIn: boolean;
  email: string;
  prefs: {
    orderUpdates: boolean;
    promotions: boolean;
    deliveryAlerts: boolean;
  };
}

export const DEFAULT_ACCOUNT: AccountState = {
  signedIn: true,
  email: DEMO_MEMBER_EMAIL,
  prefs: { orderUpdates: true, promotions: false, deliveryAlerts: false },
};

const ACCOUNT_EVENT = "l8:account-change";
export const subscribeAccount = subscribeToEvent(ACCOUNT_EVENT);

let cachedRaw: string | null | undefined;
let cachedState: AccountState = DEFAULT_ACCOUNT;

function parse(raw: string | null): AccountState {
  if (!raw) return DEFAULT_ACCOUNT;
  try {
    const v = JSON.parse(raw) as Partial<AccountState>;
    return {
      signedIn: typeof v.signedIn === "boolean" ? v.signedIn : true,
      email: typeof v.email === "string" && v.email ? v.email : DEMO_MEMBER_EMAIL,
      prefs: {
        orderUpdates: v.prefs?.orderUpdates ?? DEFAULT_ACCOUNT.prefs.orderUpdates,
        promotions: v.prefs?.promotions ?? DEFAULT_ACCOUNT.prefs.promotions,
        deliveryAlerts: v.prefs?.deliveryAlerts ?? DEFAULT_ACCOUNT.prefs.deliveryAlerts,
      },
    };
  } catch {
    return DEFAULT_ACCOUNT;
  }
}

/** Stable snapshot: returns the same object while the stored string is unchanged. */
export function getAccountSnapshot(): AccountState {
  const raw = readStorage(STORAGE_KEYS.account);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedState = parse(raw);
  }
  return cachedState;
}

export function saveAccount(next: AccountState): void {
  writeStorage(STORAGE_KEYS.account, JSON.stringify(next));
  window.dispatchEvent(new Event(ACCOUNT_EVENT));
}

export function useAccount(): AccountState {
  return useSyncExternalStore(subscribeAccount, getAccountSnapshot, () => DEFAULT_ACCOUNT);
}
