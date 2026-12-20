"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useCart } from "@/context/CartContext";
import { useUi } from "@/context/UiContext";
import { ShopSheet } from "@/components/layout/ShopSheet";

const itemBase =
  "focus-ring relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[22px] w-[22px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function ActiveDot({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute bottom-0.5 h-0.5 w-4 rounded-full bg-gold transition-opacity duration-200 ${active ? "opacity-100" : "opacity-0"}`}
    />
  );
}

const isField = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/**
 * Floating dark-glass pill (below lg): Home, Shop, Search, Account, Cart.
 * Auto-hides on scroll down; hidden on /checkout, behind modals and while typing.
 */
export function MobileDock() {
  const pathname = usePathname();
  const { itemCount, hydrated, openCart, isOpen: cartOpen } = useCart();
  const { searchOpen, openSearch } = useUi();
  const [shopOpen, setShopOpen] = useState(false);
  const [scrolledAway, setScrolledAway] = useState(false);
  const [typing, setTyping] = useState(false);

  // Hide on scroll down, reveal on scroll up (and near the top / bottom of the page).
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = Math.max(0, window.scrollY);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const delta = y - lastY;
      if (y < 80 || y >= max - 40) setScrolledAway(false);
      else if (delta > 8) setScrolledAway(true);
      else if (delta < -8) setScrolledAway(false);
      if (Math.abs(delta) > 8) lastY = y;
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hide while a text field is focused so the bar never floats above the iOS keyboard.
  useEffect(() => {
    const onIn = (e: FocusEvent) => {
      if (isField(e.target)) setTyping(true);
    };
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  if (pathname.startsWith("/checkout")) return null;

  const hidden = scrolledAway || typing || cartOpen || searchOpen;
  const isHome = pathname === "/";
  const isShop = pathname.startsWith("/shop") || pathname.startsWith("/products");
  const isAccount = pathname.startsWith("/account");
  const badge = hydrated && itemCount > 0 ? (itemCount > 99 ? "99+" : String(itemCount)) : null;
  const cls = (active: boolean) => `${itemBase} ${active ? "text-alabaster" : "text-mist hover:text-alabaster"}`;

  return (
    <>
      <nav
        aria-label="Primary mobile"
        aria-hidden={hidden}
        inert={hidden}
        className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[60] mx-auto max-w-md rounded-full border border-obsidian-700 bg-obsidian/90 p-1.5 backdrop-blur-md transition-transform duration-200 ease-out motion-reduce:transition-none lg:hidden ${
          hidden ? "translate-y-[calc(100%+max(1rem,env(safe-area-inset-bottom)))]" : "translate-y-0"
        }`}
      >
        <ul className="flex items-stretch">
          <li className="flex flex-1">
            <Link href="/" aria-current={isHome ? "page" : undefined} className={cls(isHome)}>
              <Icon>
                <path d="M4 11 12 4l8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9Z" />
              </Icon>
              <span>Home</span>
              <ActiveDot active={isHome} />
            </Link>
          </li>
          <li className="flex flex-1">
            <button type="button" onClick={() => setShopOpen(true)} aria-haspopup="dialog" className={cls(isShop)}>
              <Icon>
                <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
                <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
                <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
                <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" />
              </Icon>
              <span>Shop</span>
              <ActiveDot active={isShop} />
            </button>
          </li>

          <li className="flex flex-1">
            <button type="button" onClick={openSearch} className={cls(false)}>
              <Icon>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </Icon>
              <span>Search</span>
            </button>
          </li>
          <li className="flex flex-1">
            <Link href="/account" aria-current={isAccount ? "page" : undefined} className={cls(isAccount)}>
              <Icon>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </Icon>
              <span>Account</span>
              <ActiveDot active={isAccount} />
            </Link>
          </li>
          <li className="flex flex-1">
            <button
              type="button"
              onClick={openCart}
              aria-label={hydrated ? `Open cart, ${itemCount} item${itemCount === 1 ? "" : "s"}` : "Open cart"}
              className={cls(false)}
            >
              <span className="relative">
                <Icon>
                  <path d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 8Z" />
                  <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                </Icon>
                {badge ? (
                  <span className="price absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-extrabold leading-none text-obsidian">
                    {badge}
                  </span>
                ) : null}
              </span>
              <span>Cart</span>
            </button>
          </li>
        </ul>
      </nav>
      {shopOpen ? <ShopSheet onClose={() => setShopOpen(false)} /> : null}
    </>
  );
}
