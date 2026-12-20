"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { useCart } from "@/context/CartContext";
import { formatCAD } from "@/lib/catalog-shared";
import { ProductImage } from "@/components/product/ProductImage";

/**
 * Placeholder estimate: 5% GST + 20% BC vapour products tax, applied to the
 * merchandise subtotal. Replace with the real tax engine when payments go live.
 */
const TAX_RATE = 0.25;

const SHIPPING_OPTIONS = [
  {
    id: "local",
    name: "Local Delivery (Richmond)",
    desc: "Same-day before 4 PM cutoff; next business day after or on holidays.",
    cost: 1000,
  },
  {
    id: "standard",
    name: "Standard Shipping (BC & Canada)",
    desc: "Orders after 4 PM or holidays may ship next business day.",
    cost: 1500,
  },
  {
    id: "express",
    name: "Express Postal + Signature",
    desc: "Required on first-time orders; signature required on arrival.",
    cost: 1999,
  },
] as const;

const STORES = [
  { id: "richmond", label: "Richmond Store", note: "Ready in ~30 mins" },
  { id: "cambie", label: "Cambie Store", note: "Ready in ~30 mins" },
] as const;

const PROVINCES = [
  { code: "BC", name: "British Columbia" },
  { code: "AB", name: "Alberta" },
  { code: "ON", name: "Ontario" },
  { code: "SK", name: "Saskatchewan" },
  { code: "MB", name: "Manitoba" },
] as const;

type PayMethod = "Card" | "Apple Pay";
type Status =
  | { kind: "idle" }
  | { kind: "busy"; text: string }
  | { kind: "error"; text: string }
  | { kind: "done"; lines: string[] };

type FieldKey = "name" | "street" | "city" | "postal" | "cardNumber" | "cardExpiry" | "cardCvc" | "age";

const FIELD_IDS: Record<FieldKey, string> = {
  name: "name",
  street: "street",
  city: "city",
  postal: "postal",
  cardNumber: "card-number",
  cardExpiry: "card-expiry",
  cardCvc: "card-cvc",
  age: "age-confirm",
};

/** All amounts are integer cents; formatted as CAD for display. */
const money = formatCAD;

const inputClass =
  "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-[13px] text-ink transition-colors placeholder:text-mist focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/5 read-only:bg-paper read-only:font-semibold read-only:text-muted";
const panelClass = "rounded-2xl border border-line bg-white p-4 shadow-sm lg:px-5 lg:py-[18px]";
const headingClass = "mb-3 text-sm font-extrabold tracking-tight text-ink";

function Field({
  id,
  label,
  className = "",
  children,
}: {
  id: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="text-[11px] font-semibold text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

export function CheckoutForm() {
  const { lines, itemCount, subtotalCents, hydrated, clear } = useCart();
  const [summaryOpen, setSummaryOpen] = useState(true);
  const [pickup, setPickup] = useState(false);
  const [shipId, setShipId] = useState<(typeof SHIPPING_OPTIONS)[number]["id"]>("local");
  const [storeId, setStoreId] = useState<(typeof STORES)[number]["id"]>("richmond");

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState<(typeof PROVINCES)[number]["code"]>("BC");
  const [postal, setPostal] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [note, setNote] = useState("");
  const [age, setAge] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const ship = SHIPPING_OPTIONS.find((o) => o.id === shipId) ?? SHIPPING_OPTIONS[0];
  const store = STORES.find((s) => s.id === storeId) ?? STORES[0];
  const shipCost = pickup ? 0 : ship.cost;
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const total = subtotalCents + shipCost + taxCents;
  const totalLabel = `${money(total)} CAD`;
  const busy = status.kind === "busy";

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current.length = 0;
  };

  const fail = (text: string, key: FieldKey) => {
    setStatus({ kind: "error", text });
    document.getElementById(FIELD_IDS[key])?.focus();
  };

  const validate = (method: PayMethod): boolean => {
    if (!age) {
      fail("Please confirm you are of legal vaping age (19+ in BC) before paying.", "age");
      return false;
    }
    if (!pickup) {
      const required: [FieldKey, string, string][] = [
        ["name", name, "full name"],
        ["street", street, "street address"],
        ["city", city, "city"],
        ["postal", postal, "postal code"],
      ];
      for (const [key, value, label] of required) {
        if (!value.trim()) {
          fail(`Please enter your ${label}.`, key);
          return false;
        }
      }
    }
    if (method === "Card") {
      if (cardNumber.replace(/\D/g, "").length < 13) {
        fail("Enter a valid card number (demo: 4242 4242 4242 4242).", "cardNumber");
        return false;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
        fail("Enter expiry as MM/YY.", "cardExpiry");
        return false;
      }
      if (cardCvc.length < 3) {
        fail("Enter the 3–4 digit security code.", "cardCvc");
        return false;
      }
    }
    return true;
  };

  const buildReceipt = (method: PayMethod): string[] => {
    const digits = cardNumber.replace(/\D/g, "");
    const last4 = digits.length >= 4 ? digits.slice(-4) : "4242";
    const provinceName = PROVINCES.find((p) => p.code === province)?.name ?? province;
    return [
      `${itemCount} ${itemCount === 1 ? "item" : "items"}: ${lines
        .map((l) => `${l.name} — ${l.flavorName} × ${l.qty}`)
        .join("; ")}`,
      method === "Apple Pay"
        ? "Method: Apple Pay (simulated)"
        : `Card ending in ${last4} (simulated — Moneris sandbox not yet connected)`,
      pickup ? `Pickup: ${store.label}` : `${ship.name} (${money(ship.cost)}) · ${provinceName}, Canada`,
      `Total: ${totalLabel}`,
      "Receipt shown right here on lucky8vapes.com — no external redirect.",
    ];
  };

  const pay = (method: PayMethod) => {
    if (busy || lines.length === 0) return;
    clearTimers();
    if (!validate(method)) return;

    setStatus({
      kind: "busy",
      text:
        method === "Apple Pay"
          ? "Simulating Apple Pay token & session on lucky8vapes.com…"
          : "Simulating inline card tokenization (Moneris sandbox not yet connected)…",
    });
    timers.current.push(
      setTimeout(
        () =>
          setStatus({
            kind: "busy",
            text: "Simulating authorization of CAD total & age/fulfillment details…",
          }),
        850,
      ),
      setTimeout(() => {
        // Simulated approval: build the receipt from the live cart, then empty it.
        setStatus({ kind: "done", lines: buildReceipt(method) });
        clear();
      }, 1750),
    );
  };

  const onCardNumber = (e: ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 19);
    setCardNumber(digits.replace(/(.{4})/g, "$1 ").trim());
  };
  const onExpiry = (e: ChangeEvent<HTMLInputElement>) => {
    const d = e.target.value.replace(/\D/g, "").slice(0, 4);
    setCardExpiry(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
  };
  const onCvc = (e: ChangeEvent<HTMLInputElement>) => {
    setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4));
  };

  const modeBtn = (active: boolean) =>
    `focus-ring inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-xs font-bold transition-colors ${
      active ? "border-ink bg-white text-ink ring-1 ring-ink" : "border-line bg-paper text-muted hover:text-ink"
    }`;

  // Simulated approval: the cart is already cleared, so show the receipt on its own.
  if (status.kind === "done") {
    return (
      <section
        aria-live="polite"
        className="mx-auto max-w-xl rounded-2xl border border-[#b7e4c7] bg-[#f0fdf4] p-6 text-[#14532d]"
      >
        <h2 className="text-lg font-extrabold">Order Confirmed (Simulated) — Stayed on lucky8vapes.com</h2>
        <p className="mt-1 text-xs font-semibold text-[#166534]">No real charge was made.</p>
        <div className="mt-4 space-y-1 text-[13px] text-[#166534]">
          {status.lines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
        <Link
          href="/"
          className="focus-ring mt-6 inline-block rounded-sm bg-gold px-5 py-3 text-sm font-bold uppercase tracking-wider text-obsidian hover:bg-gold-600"
        >
          Continue shopping
        </Link>
      </section>
    );
  }

  // Wait for the persisted cart to load so we never flash "empty" on refresh.
  if (!hydrated) {
    return (
      <div role="status" className="py-24 text-center text-sm text-muted">
        Loading your cart…
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
        <span aria-hidden="true" className="text-5xl font-extrabold italic text-obsidian">
          8
        </span>
        <h2 className="mt-3 text-lg font-extrabold text-ink">Your cart is empty</h2>
        <p className="mt-1 text-sm text-muted">Add something to your cart and it will show up here.</p>
        <Link
          href="/shop/disposables"
          className="focus-ring mt-6 inline-block rounded-sm bg-gold px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-obsidian hover:bg-gold-600"
        >
          Back to the shop
        </Link>
      </section>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.25fr_0.85fr] lg:items-start lg:gap-6">
      <aside className="flex flex-col gap-3 lg:sticky lg:top-40 lg:order-2">
        <section className={`${panelClass} overflow-hidden !p-0`} aria-label="Order summary">
          <button
            type="button"
            onClick={() => setSummaryOpen((o) => !o)}
            aria-expanded={summaryOpen}
            aria-controls="summary-content"
            className="focus-ring flex w-full items-center justify-between bg-white px-4 py-3.5 text-[13.5px] font-bold text-ink lg:pointer-events-none"
          >
            <span className="inline-flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              Order Summary ({itemCount})
            </span>
            <span className="price">{totalLabel}</span>
          </button>
          <div
            id="summary-content"
            className={`flex-col gap-2.5 border-t border-line px-4 pb-4 pt-3.5 lg:flex ${summaryOpen ? "flex" : "hidden"}`}
          >
            <ul className="flex flex-col gap-3">
              {lines.map((line) => (
                <li key={line.key} className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <ProductImage
                      src={line.image}
                      alt={`${line.name} — ${line.flavorName}`}
                      category={line.category}
                      sizes="46px"
                      compact
                      className="size-[46px] shrink-0 rounded-[10px] border border-line"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-bold leading-snug">{line.name}</div>
                      <div className="mt-0.5 truncate text-[11.5px] text-muted">
                        {line.flavorName} · Qty {line.qty}
                      </div>
                    </div>
                  </div>
                  <div className="price shrink-0 text-[13px] font-bold">
                    {money(line.unitPriceCents * line.qty)}
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-t border-line pt-2.5 text-[12.5px] text-muted">
              <span>Subtotal</span>
              <span className="price">{money(subtotalCents)}</span>
            </div>
            <div className="flex justify-between text-[12.5px] text-muted">
              <span>Delivery / Shipping</span>
              <span className="price">{pickup ? "Free" : money(shipCost)}</span>
            </div>
            <div className="flex justify-between text-[12.5px] text-muted">
              <span>Taxes (GST + BC Vapour)</span>
              <span className="price">{money(taxCents)}</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-line pt-2.5 text-[15px] font-extrabold text-ink">
              <span>Total</span>
              <span className="price">{totalLabel}</span>
            </div>
          </div>
        </section>
        <p className="px-2 text-center text-[11px] leading-relaxed text-muted">
          Secure Canadian checkout on lucky8vapes.com · Billed in CAD
        </p>
      </aside>

      <div className="flex flex-col gap-3 lg:order-1 lg:gap-3.5">
        <section className={panelClass} aria-label="Express checkout">
          <div className="mb-2.5 text-center text-[10.5px] font-bold uppercase tracking-[0.08em] text-muted">
            Express Checkout
          </div>
          <button
            type="button"
            onClick={() => pay("Apple Pay")}
            disabled={busy}
            aria-label="Pay with Apple Pay"
            className="focus-ring flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-black text-[17px] font-medium text-white transition hover:bg-[#1b1c24] active:scale-[0.99] disabled:cursor-progress disabled:opacity-65"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="21" viewBox="0 0 24 28" fill="#FFFFFF" aria-hidden="true">
              <path d="M19.6 14.7c0-2.6 2.1-3.9 2.2-4-1.2-1.8-3.1-2-3.8-2.1-1.6-.2-3.1 1-3.9 1-.8 0-2.1-1-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.8 1.3 10.3.9 1.2 1.9 2.6 3.3 2.5 1.3-.1 1.8-.8 3.4-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.2-2.5 1-1.5 1.4-2.9 1.4-3 0-.1-2.7-1-2.7-3.9zM16.8 6.4c.7-.9 1.2-2.1 1.1-3.3-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.2 1.2.1 2.3-.6 3-1.5z" />
            </svg>
            <span>Pay</span>
          </button>
        </section>

        <div className="flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
          Or continue below
        </div>

        <section className={panelClass} aria-label="Contact and delivery">
          <h2 className={headingClass}>Contact &amp; Delivery</h2>

          <div className="mb-3 grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={!pickup} onClick={() => setPickup(false)} className={modeBtn(!pickup)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              Ship / Deliver
            </button>
            <button type="button" aria-pressed={pickup} onClick={() => setPickup(true)} className={modeBtn(pickup)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              Store Pickup
            </button>
          </div>

          {pickup && (
            <div className="mb-3 rounded-xl border border-line bg-paper px-3 py-2.5">
              <Field id="store-select" label="Pickup Store (Photo ID 19+ required)">
                <select
                  id="store-select"
                  value={storeId}
                  onChange={(e) => setStoreId(e.target.value as typeof storeId)}
                  className={inputClass}
                >
                  {STORES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} — {s.note}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          )}

          <div className="grid grid-cols-2 gap-x-2.5 gap-y-2.5">
            <Field id="email" label="Email" className="col-span-2">
              <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} />
            </Field>
            <Field id="name" label="Full name" className="col-span-2">
              <input id="name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="First and last name" className={inputClass} />
            </Field>
            <Field id="phone" label="Phone number" className="col-span-2">
              <input id="phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(604) 555-0188" className={inputClass} />
            </Field>

            {!pickup && (
              <>
                <Field id="street" label="Street address" className="col-span-2">
                  <input id="street" type="text" autoComplete="address-line1" value={street} onChange={(e) => setStreet(e.target.value)} placeholder="Street address, suite, unit" className={inputClass} />
                </Field>
                <Field id="city" label="City">
                  <input id="city" type="text" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Richmond" className={inputClass} />
                </Field>
                <Field id="province" label="Province">
                  <select id="province" value={province} onChange={(e) => setProvince(e.target.value as typeof province)} className={inputClass}>
                    {PROVINCES.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id="postal" label="Postal code">
                  <input id="postal" type="text" autoComplete="postal-code" value={postal} onChange={(e) => setPostal(e.target.value)} placeholder="V6Y 1A1" className={inputClass} />
                </Field>
                <Field id="country" label="Country">
                  <input id="country" type="text" value="Canada" readOnly className={inputClass} />
                </Field>
              </>
            )}
          </div>
        </section>

        {!pickup && (
          <section className={panelClass} aria-label="Shipping method">
            <h2 className={headingClass}>Shipping Method</h2>
            <div className="flex flex-col gap-2">
              {SHIPPING_OPTIONS.map((o) => {
                const active = o.id === shipId;
                return (
                  <label
                    key={o.id}
                    className={`flex cursor-pointer items-start justify-between gap-2.5 rounded-xl border px-3 py-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
                      active ? "border-ink bg-[#fcfbf8] ring-1 ring-ink" : "border-line"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="radio"
                        name="delivery"
                        checked={active}
                        onChange={() => setShipId(o.id)}
                        className="mt-0.5 accent-ink"
                      />
                      <div>
                        <div className="text-[12.5px] font-bold">
                          {o.name} · <span className="text-[11px] font-semibold text-emerald-800">In stock</span>
                        </div>
                        <div className="mt-0.5 text-[11px] leading-snug text-muted">{o.desc}</div>
                      </div>
                    </div>
                    <span className="price whitespace-nowrap text-xs font-extrabold">{money(o.cost)}</span>
                  </label>
                );
              })}
            </div>
          </section>
        )}

        <section className={panelClass} aria-label="Payment">
          <h2 className={headingClass}>Payment</h2>

          <div className="mb-3 overflow-hidden rounded-xl border border-ink ring-1 ring-ink">
            <div className="flex items-center justify-between gap-2 bg-white px-3 py-2.5 text-[12.5px] font-bold">
              <span className="inline-flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
                Credit / Debit Card
              </span>
              <div className="inline-flex items-center gap-1.5" role="img" aria-label="Accepted cards: Visa, Mastercard, American Express">
                <svg className="h-[18px] w-auto rounded-[3px]" viewBox="0 0 48 30" width="28" height="18" aria-hidden="true">
                  <rect width="48" height="30" rx="4" fill="#FFFFFF" stroke="#D8D2C5" />
                  <text x="24" y="19.5" textAnchor="middle" fill="#1A1F71" fontFamily="Arial, Helvetica, sans-serif" fontStyle="italic" fontWeight="900" fontSize="12.5" letterSpacing="0.5">VISA</text>
                </svg>
                <svg className="h-[18px] w-auto rounded-[3px]" viewBox="0 0 48 30" width="28" height="18" aria-hidden="true">
                  <rect width="48" height="30" rx="4" fill="#FFFFFF" stroke="#D8D2C5" />
                  <circle cx="19.5" cy="15" r="7.5" fill="#EB001B" />
                  <circle cx="28.5" cy="15" r="7.5" fill="#F79E1B" fillOpacity="0.88" />
                </svg>
                <svg className="h-[18px] w-auto rounded-[3px]" viewBox="0 0 48 30" width="28" height="18" aria-hidden="true">
                  <rect width="48" height="30" rx="4" fill="#2E77BC" />
                  <text x="24" y="18.2" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="8.5" letterSpacing="0.4">AMEX</text>
                </svg>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 border-t border-line bg-paper p-3">
              <Field id="card-number" label="Card number" className="col-span-2">
                <input id="card-number" type="text" inputMode="numeric" autoComplete="cc-number" maxLength={23} value={cardNumber} onChange={onCardNumber} placeholder="1234 5678 1234 5678" className={inputClass} />
              </Field>
              <Field id="card-expiry" label="Expiry (MM/YY)">
                <input id="card-expiry" type="text" inputMode="numeric" autoComplete="cc-exp" maxLength={5} value={cardExpiry} onChange={onExpiry} placeholder="08/28" className={inputClass} />
              </Field>
              <Field id="card-cvc" label="Security code">
                <input id="card-cvc" type="text" inputMode="numeric" autoComplete="cc-csc" maxLength={4} value={cardCvc} onChange={onCvc} placeholder="123" className={inputClass} />
              </Field>
            </div>
          </div>

          <Field id="order-note" label="Delivery instructions (optional)" className="mb-2.5">
            <textarea id="order-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Buzz code or delivery note..." className={inputClass} />
          </Field>

          <label className="mb-3.5 mt-1 flex items-start gap-2 text-[11.5px] leading-snug text-ink">
            <input
              id="age-confirm"
             
              type="checkbox"
              checked={age}
              onChange={(e) => setAge(e.target.checked)}
              className="mt-0.5 accent-ink"
            />
            <span>I confirm I am of legal vaping age in my province (19+ in BC) and agree to the store terms.</span>
          </label>

          <button
            type="button"
            onClick={() => pay("Card")}
            disabled={busy}
            className="focus-ring flex w-full items-center justify-center gap-2 rounded-xl bg-obsidian px-4 py-3.5 text-sm font-bold text-white transition hover:bg-obsidian-700 active:scale-[0.99] disabled:cursor-progress disabled:opacity-65"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span>
              Pay Now · <span className="price">{totalLabel}</span>
            </span>
          </button>

          <div role="status" aria-live="polite">
            {(status.kind === "busy" || status.kind === "error") && (
              <div
                className={`mt-3 rounded-[10px] border px-3.5 py-3 text-[12.5px] leading-snug ${
                  status.kind === "error"
                    ? "border-[#e8b4b0] bg-[#fdf3f2] text-[#8a1f17]"
                    : "border-line bg-[#faf8f4] text-ink"
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {status.kind === "busy" && (
                    <span className="size-3.5 shrink-0 animate-spin rounded-full border-2 border-ink/20 border-t-ink" />
                  )}
                  <span>{status.text}</span>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
