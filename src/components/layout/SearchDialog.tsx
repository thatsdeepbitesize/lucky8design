"use client";

import { useDeferredValue, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { SearchEntry } from "@/lib/catalog-shared";
import { useModal } from "@/lib/use-modal";
import { SearchResultRow } from "@/components/layout/SearchResultRow";

const MAX_RESULTS = 8;

function rank(entries: SearchEntry[], query: string): SearchEntry[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  return entries
    .filter((e) => terms.every((t) => e.haystack.includes(t)))
    .sort((a, b) => Number(b.inStock) - Number(a.inStock))
    .slice(0, MAX_RESULTS);
}

interface SearchDialogProps {
  entries: SearchEntry[];
  onClose: () => void;
}

/** Instant client-side search over the compact index (no network). */
export function SearchDialog({ entries, onClose }: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const deferred = useDeferredValue(query);
  const results = useMemo(() => rank(entries, deferred), [entries, deferred]);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const listId = useId();

  useModal(true, panelRef, { onEscape: onClose, initialFocusRef: inputRef });

  const activeIndex = results.length ? Math.min(active, results.length - 1) : -1;

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      linkRefs.current[activeIndex]?.click();
    }
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-start justify-center p-4 pt-[10vh]">
      <div aria-hidden="true" onClick={onClose} className="animate-fade-in absolute inset-0 bg-obsidian-900/80" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search products"
        className="animate-fade-in relative w-full max-w-2xl overflow-hidden rounded-md border border-obsidian-700 bg-obsidian text-alabaster shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-obsidian-700 px-5">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-gold" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
            aria-autocomplete="list"
            placeholder="Search brands, flavours, categories…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            className="h-16 w-full bg-transparent text-base text-alabaster placeholder:text-mist focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="focus-ring rounded-sm border border-obsidian-700 px-1.5 py-0.5 text-[10px] font-semibold text-mist hover:text-alabaster"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {deferred.trim() === "" ? (
            <p className="px-5 py-6 text-sm text-mist">
              Try <span className="font-semibold text-alabaster">ALLO</span>,{" "}
              <span className="font-semibold text-alabaster">grape ice</span> or{" "}
              <span className="font-semibold text-alabaster">nic salt</span>.
            </p>
          ) : results.length === 0 ? (
            <p className="px-5 py-6 text-sm text-mist">
              No matches for <span className="font-semibold text-alabaster">&ldquo;{deferred}&rdquo;</span>.
            </p>
          ) : (
            <ul id={listId} role="listbox" aria-label="Search results" className="py-2">
              {results.map((r, i) => (
                <SearchResultRow
                  key={r.key}
                  entry={r}
                  id={`${listId}-${i}`}
                  active={i === activeIndex}
                  linkRef={(el) => {
                    linkRefs.current[i] = el;
                  }}
                  onHover={() => setActive(i)}
                  onSelect={onClose}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
