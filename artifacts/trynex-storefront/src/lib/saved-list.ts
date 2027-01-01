import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";

type Store = Pick<Storage, "getItem" | "setItem">;

/**
 * A list in the browser's storage that several open tabs share. Each tab
 * remembers the text it last saw there, so a tab with nothing new never writes
 * its old list over what the customer added in another tab.
 */
export function openSaved(key: string, store: () => Store = () => window.localStorage) {
  const read = () => { try { return store().getItem(key) || "[]"; } catch { return "[]"; } };
  let known = read();
  return {
    text: () => known,
    write(text: string) {
      if (text === known) return;
      try { store().setItem(key, text); known = text; } catch { /* storage is full or switched off */ }
    },
    /** What another tab saved since this tab last looked, or null. */
    incoming(): string | null {
      const now = read();
      if (now === known) return null;
      known = now;
      return now;
    },
  };
}

function parse<T>(text: string): T[] {
  try { const value = JSON.parse(text); return Array.isArray(value) ? value : []; } catch { return []; }
}

const same = <T,>(items: T[]) => items;

/** State that is kept in localStorage and follows the customer's other tabs. */
export function useSavedList<T>(key: string, { tidy = same, delay = 0 }: { tidy?: (items: T[]) => T[]; delay?: number } = {}): [T[], Dispatch<SetStateAction<T[]>>] {
  const [saved] = useState(() => openSaved(key));
  const [items, setItems] = useState<T[]>(() => tidy(parse<T>(saved.text())));
  const latest = useRef(items);
  latest.current = items;

  // Quick repeated changes become one write; leaving the page writes at once.
  useEffect(() => {
    const save = () => saved.write(JSON.stringify(latest.current));
    const timer = window.setTimeout(save, delay);
    const onHide = () => { if (document.visibilityState === "hidden") save(); };
    window.addEventListener("beforeunload", save);
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeunload", save);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [items, delay, saved]);

  useEffect(() => {
    const follow = () => {
      const text = saved.incoming();
      if (text !== null) setItems(tidy(parse<T>(text)));
    };
    const onStorage = (event: StorageEvent) => { if (event.key === key || event.key === null) follow(); };
    const onShow = () => { if (document.visibilityState === "visible") follow(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onShow);
    document.addEventListener("visibilitychange", onShow);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onShow);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [key, saved, tidy]);

  return [items, setItems];
}
