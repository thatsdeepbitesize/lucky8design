"use client";

import { useState, type FormEvent } from "react";
import { saveAccount, type AccountState } from "@/lib/account-store";
import { DEMO_MEMBER_EMAIL } from "@/lib/site";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Member email + Edit / Sign out. Simulated: persists to localStorage only. */
export function MemberCard({ account }: { account: AccountState }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(account.email);
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = draft.trim();
    if (!EMAIL_RE.test(next)) {
      setError("Enter a valid email address.");
      return;
    }
    saveAccount({ ...account, email: next });
    setEditing(false);
    setError("");
  };

  const startEdit = () => {
    setDraft(account.email);
    setError("");
    setEditing(true);
  };

  if (!account.signedIn) {
    return (
      <section aria-labelledby="member-heading" className="rounded-md border border-line bg-alabaster p-6 sm:p-8">
        <p className="eyebrow text-muted">Signed out</p>
        <h2 id="member-heading" className="mt-2 text-xl font-extrabold uppercase tracking-[0.1em] text-ink">
          You&apos;re signed out
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
          Sign in to see orders, rewards and preferences. This is a demo, so no password is needed.
        </p>
        <button
          type="button"
          onClick={() => saveAccount({ ...account, signedIn: true, email: account.email || DEMO_MEMBER_EMAIL })}
          className="focus-ring mt-5 rounded-sm bg-gold px-5 py-3 text-xs font-bold uppercase tracking-wider text-obsidian transition-colors hover:bg-gold-600"
        >
          Sign in (demo)
        </button>
      </section>
    );
  }

  return (
    <section aria-labelledby="member-heading" className="rounded-md border border-line bg-alabaster p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-obsidian text-xl font-extrabold italic text-gold"
        >
          8
        </span>
        <div className="min-w-0 flex-1">
          <p className="eyebrow text-muted">Member</p>
          <h2 id="member-heading" className="sr-only">
            Member details
          </h2>
          {editing ? (
            <form onSubmit={submit} noValidate className="mt-2">
              <label htmlFor="member-email" className="text-xs font-bold text-muted">
                Email address
              </label>
              <input
                id="member-email"
                type="email"
                autoComplete="email"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "member-email-error" : undefined}
                className="focus-ring mt-1 block w-full rounded-sm border border-line bg-paper px-3 py-2.5 text-base text-ink"
              />
              {error ? (
                <p id="member-email-error" role="alert" className="mt-1.5 text-xs font-semibold text-red-700">
                  {error}
                </p>
              ) : null}
              <div className="mt-3 flex gap-2">
                <button
                  type="submit"
                  className="focus-ring rounded-sm bg-obsidian px-4 py-2 text-xs font-bold uppercase tracking-wider text-alabaster hover:bg-obsidian-800"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="focus-ring rounded-sm border border-line px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink hover:border-ink"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className="mt-1 break-all text-lg font-bold text-ink">{account.email}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={startEdit}
                  className="focus-ring rounded-sm border border-line px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:border-ink"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => saveAccount({ ...account, signedIn: false })}
                  className="focus-ring rounded-sm border border-line px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted transition-colors hover:border-ink hover:text-ink"
                >
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
