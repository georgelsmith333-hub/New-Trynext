import { useEffect, useRef, type RefObject } from "react";

/**
 * For a bar fixed to the bottom of the screen: tells the page how high it is
 * (--mobile-sticky-offset), so the WhatsApp and back-to-top buttons stay above
 * it and the last lines of the page are not hidden behind it.
 */
export function useBottomBar<T extends HTMLElement>(shown = true): RefObject<T | null> {
  const bar = useRef<T>(null);
  useEffect(() => {
    const element = bar.current;
    if (!element || !shown) return;
    const root = document.documentElement;
    const tell = () => root.style.setProperty("--mobile-sticky-offset", `${element.offsetHeight}px`);
    tell();
    const size = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(tell);
    size?.observe(element);
    window.addEventListener("resize", tell);
    return () => {
      size?.disconnect();
      window.removeEventListener("resize", tell);
      root.style.removeProperty("--mobile-sticky-offset");
    };
  }, [shown]);
  return bar;
}
