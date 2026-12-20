"use client";

import { saveAccount, type AccountState } from "@/lib/account-store";
import { CONTACT_EMAIL, STORES } from "@/lib/site";
import { PreferenceToggle } from "@/components/account/PreferenceToggle";

const card = "rounded-md border border-line bg-alabaster p-6 sm:p-8";
const heading = "text-lg font-extrabold uppercase tracking-[0.14em] text-ink";

/** Rewards balance, communication preferences and help contact. */
export function AccountSidebar({ account }: { account: AccountState }) {
  const setPref = (key: keyof AccountState["prefs"], value: boolean) =>
    saveAccount({ ...account, prefs: { ...account.prefs, [key]: value } });
  const phone = STORES[0].phone;
  const link =
    "focus-ring rounded-sm font-bold text-ink underline decoration-line underline-offset-4 hover:decoration-ink";

  return (
    <aside className="flex flex-col gap-6">
      <section aria-labelledby="rewards-heading" className="rounded-md border border-gold bg-gold-100 p-6 sm:p-8">
        <p className="eyebrow text-obsidian">Store credit &amp; rewards</p>
        <h2 id="rewards-heading" className="sr-only">
          Store credit and rewards balance
        </h2>
        <p className="price mt-3 text-4xl font-extrabold text-obsidian">$0.00 CAD</p>
        <p className="mt-1 text-sm font-semibold text-obsidian">available to redeem</p>
        <p className="mt-4 text-xs leading-relaxed text-obsidian/80">
          Our loyalty program rewards your support, in store and online.
        </p>
      </section>

      <section aria-labelledby="prefs-heading" className={card}>
        <h2 id="prefs-heading" className={heading}>
          Communication
        </h2>
        <div className="mt-2 divide-y divide-line">
          <PreferenceToggle
            id="pref-orders"
            label="Order updates"
            description="Receipts and order status."
            checked={account.prefs.orderUpdates}
            onChange={(v) => setPref("orderUpdates", v)}
          />
          <PreferenceToggle
            id="pref-promos"
            label="Promotions & new arrivals"
            description="Occasional offers for adult customers (19+)."
            checked={account.prefs.promotions}
            onChange={(v) => setPref("promotions", v)}
          />
          <PreferenceToggle
            id="pref-delivery"
            label="Same-day delivery alerts"
            description="Heads-up for Richmond and Cambie delivery."
            checked={account.prefs.deliveryAlerts}
            onChange={(v) => setPref("deliveryAlerts", v)}
          />
        </div>
        <p className="mt-3 text-xs text-muted">Saved on this device only.</p>
      </section>

      <section aria-labelledby="help-heading" className={card}>
        <h2 id="help-heading" className={heading}>
          Need help?
        </h2>
        <ul className="mt-4 space-y-3 text-sm">
          <li>
            <a href={`tel:${phone.replace(/\D/g, "")}`} className={`price ${link}`}>
              {phone}
            </a>
          </li>
          <li>
            <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
              {CONTACT_EMAIL}
            </a>
          </li>
        </ul>
      </section>
    </aside>
  );
}
