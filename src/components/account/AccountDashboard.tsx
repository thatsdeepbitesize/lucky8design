"use client";

import Link from "next/link";
import { useAccount } from "@/lib/account-store";
import { STORES } from "@/lib/site";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { MemberCard } from "@/components/account/MemberCard";
import { QuickLinks } from "@/components/account/QuickLinks";

/** Simulated customer portal (staging): all state is local to this browser. */
export function AccountDashboard() {
  const account = useAccount();

  return (
    <>
      <section className="bg-obsidian text-alabaster">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <p className="eyebrow text-gold">Your account</p>
          <h1 className="mt-3 text-3xl font-extrabold uppercase tracking-[0.06em] sm:text-4xl">Account dashboard</h1>
          <p className="mt-3 max-w-xl text-sm text-mist">
            Staging preview: this is a sample account. Nothing is sent to or saved on a server.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1.6fr_1fr] lg:items-start lg:px-8 lg:py-14">
        <div className="flex flex-col gap-6">
          <MemberCard account={account} />

          <section
            id="orders"
            aria-labelledby="orders-heading"
            className="scroll-mt-40 rounded-md border border-line bg-alabaster p-6 sm:p-8"
          >
            <h2 id="orders-heading" className="text-lg font-extrabold uppercase tracking-[0.14em] text-ink">
              Orders
            </h2>
            <div className="mt-5 rounded-sm border border-dashed border-line px-6 py-10 text-center">
              <p className="text-base font-bold text-ink">No orders yet</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
                When you place an order, it will show up here with its status.
              </p>
              <Link
                href="/shop/disposables/"
                className="focus-ring mt-6 inline-block rounded-sm bg-gold px-6 py-3 text-xs font-bold uppercase tracking-wider text-obsidian transition-colors hover:bg-gold-600"
              >
                Start Shopping
              </Link>
            </div>
          </section>

          <section aria-labelledby="sync-heading" className="rounded-md bg-obsidian p-6 text-alabaster sm:p-8">
            <p className="eyebrow text-gold">In-store purchases</p>
            <h2 id="sync-heading" className="mt-2 text-lg font-extrabold uppercase tracking-[0.1em]">
              Link your store receipts
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist">
              Shopped at our {STORES.map((s) => s.name).join(" or ")} store? Give the same email address at checkout
              and your in-store purchases sync to this account automatically.
            </p>
          </section>

          <QuickLinks />
        </div>

        <AccountSidebar account={account} />
      </div>
    </>
  );
}
