/**
 * Cards and sections rise a little, once, when they come up from the bottom.
 * Use it as a ref: `<div ref={rise}>`. Nothing is ever hidden, and nothing
 * stays animated afterwards.
 */
let watcher: IntersectionObserver | null = null;

function watch(): IntersectionObserver | null {
  if (watcher || typeof IntersectionObserver === "undefined") return watcher;
  watcher = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      watcher?.unobserve(entry.target);
      // Only what comes in from below: no jump for what is already in view or is passed by on the way up.
      if (entry.boundingClientRect.top < window.innerHeight * 0.6 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) continue;
      entry.target.animate?.([{ translate: "0 28px", scale: "0.975" }, { translate: "0 0", scale: "1" }], { duration: 560, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" });
    }
  });
  return watcher;
}

export function rise(element: HTMLElement | null): void {
  if (element) watch()?.observe(element);
}
