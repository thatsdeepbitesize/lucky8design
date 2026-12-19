"use client";

/**
 * Tiny helpers for browser-only state (localStorage / <html> attributes),
 * designed for useSyncExternalStore: server + hydration use the server
 * snapshot, then React re-renders with the client value — no hydration
 * mismatch and no setState-in-effect.
 */

/** Subscribe to a custom window event plus cross-tab `storage` events. */
export function subscribeToEvent(eventName: string) {
  return (onChange: () => void) => {
    window.addEventListener(eventName, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(eventName, onChange);
      window.removeEventListener("storage", onChange);
    };
  };
}

export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage full / disabled — keep working in memory */
  }
}
