/** Site-wide constants shared by server and client components. */

export const SITE_NAME = "Lucky 8 Vapes";

/** Full logo (white lettering + gold 8, transparent) cropped tight; intrinsic pixel size. */
export const BRAND_WORDMARK = {
  src: "/brand/luckylogo-trim.png",
  width: 1492,
  height: 269,
} as const;

/** Mandatory Health Canada nicotine warning (verbatim). */
export const HEALTH_WARNING =
  "WARNING: Vaping products contain nicotine, a highly addictive chemical.";
export const HEALTH_WARNING_SOURCE = "Health Canada";

export const FREE_SHIPPING_THRESHOLD_CENTS = 100_00;
export const MAX_LINE_QTY = 10;
export const MIN_AGE = 19;

export const STORAGE_KEYS = {
  ageOk: "l8_age_ok",
  cart: "l8_cart_v1",
  pickupStore: "l8_pickup_store",
  account: "l8_account_v1",
} as const;

/** Public business contact details (not a member's personal email). */
export const CONTACT_EMAIL = "info@lucky8vapes.com";
export const INSTAGRAM_HANDLE = "@lucky8vapes";
export const INSTAGRAM_URL = "https://instagram.com/lucky8vapes";

/** Placeholder identity for the simulated staging account. Never a real address. */
export const DEMO_MEMBER_EMAIL = "member@lucky8vapes.com";

/** Age confirmation lifetime (30 days). */
export const AGE_OK_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export type StoreId = "richmond" | "cambie";

export interface StoreLocation {
  id: StoreId;
  name: string;
  address: string;
  city: string;
  phone: string;
}

export const STORES: readonly StoreLocation[] = [
  {
    id: "richmond",
    name: "Richmond",
    address: "8040 Anderson Rd",
    city: "Richmond, BC V6Y 1S4",
    phone: "(604) 447-8273",
  },
  {
    id: "cambie",
    name: "Cambie",
    address: "2931 Cambie St",
    city: "Vancouver, BC V5Z 2V7",
    phone: "(778) 379-8273",
  },
] as const;

export const DEFAULT_STORE_ID: StoreId = "richmond";

/**
 * Runs in <head> before first paint: if the visitor confirmed 19+ within the
 * TTL, flag <html> so the server-rendered age gate stays hidden (no flash).
 */
export const AGE_GATE_BOOT_SCRIPT = `(function(){try{var r=localStorage.getItem(${JSON.stringify(
  STORAGE_KEYS.ageOk,
)});if(!r)return;var v=JSON.parse(r);if(v&&v.v===1&&Date.now()-v.at<${AGE_OK_TTL_MS})document.documentElement.setAttribute("data-age-ok","")}catch(e){}})()`;
