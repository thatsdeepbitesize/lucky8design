"use client";

import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal behaviour: scroll lock, initial focus, Tab focus trap,
 * optional Escape-to-close, and focus restore on close.
 */
export function useModal(
  open: boolean,
  containerRef: RefObject<HTMLElement | null>,
  options: { onEscape?: () => void; initialFocusRef?: RefObject<HTMLElement | null> } = {},
) {
  const { onEscape, initialFocusRef } = options;
  const onEscapeRef = useRef(onEscape);

  useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    root.setAttribute("data-scroll-lock", "");

    const focusFirst = () => {
      const container = containerRef.current;
      if (!container) return;
      const target = initialFocusRef?.current ?? container.querySelector<HTMLElement>(FOCUSABLE) ?? container;
      target.focus({ preventScroll: true });
    };
    const raf = window.requestAnimationFrame(focusFirst);

    const onKeyDown = (event: KeyboardEvent) => {
      const container = containerRef.current;
      if (!container) return;
      if (event.key === "Escape" && onEscapeRef.current) {
        event.preventDefault();
        onEscapeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
      root.removeAttribute("data-scroll-lock");
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, containerRef, initialFocusRef]);
}
