import { useEffect } from "react";
import "./theme.css";

const DEEP = ".product-card-3d, .bento-card, .depth-card";

/** Touch screens have no mouse, so products turn with the page: -1 at the bottom of the screen, 1 at the top. */
function turnWithPage(): () => void {
  let frame = 0;
  const turn = () => {
    frame = 0;
    const height = window.innerHeight;
    const seen = [...document.querySelectorAll<HTMLElement>(".card-solid")].map((photo) => ({ photo, rect: (photo.parentElement ?? photo).getBoundingClientRect() })).filter(({ rect }) => rect.bottom > -40 && rect.top < height + 40);
    for (const { photo, rect } of seen) photo.style.setProperty("--turn", Math.max(-1, Math.min(1, 1 - (rect.top + rect.height / 2) / (height / 2))).toFixed(3));
  };
  const ask = () => { if (!frame) frame = requestAnimationFrame(turn); };
  ask();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  return () => { window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); cancelAnimationFrame(frame); };
}

/** The 3D Dynamic theme's shared layer: one listener tilts whichever card is under the mouse. */
export default function Effects() {
  useEffect(() => {
    if (window.matchMedia("(hover: none) and (prefers-reduced-motion: no-preference)").matches) return turnWithPage();
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let card: HTMLElement | null = null, frame = 0, x = 0, y = 0;
    const clear = () => { card?.style.setProperty("--rx", "0"); card?.style.setProperty("--ry", "0"); card?.removeAttribute("data-lifted"); card = null; };
    const apply = () => {
      frame = 0;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (x - rect.left) / rect.width)), py = Math.min(1, Math.max(0, (y - rect.top) / rect.height));
      card.style.setProperty("--ry", ((px - 0.5) * 2).toFixed(3));
      card.style.setProperty("--rx", ((0.5 - py) * 2).toFixed(3));
      card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const next = event.target instanceof Element ? event.target.closest<HTMLElement>(DEEP) : null;
      if (next !== card) { clear(); card = next; card?.setAttribute("data-lifted", ""); }
      x = event.clientX; y = event.clientY;
      if (card && !frame) frame = requestAnimationFrame(apply);
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", clear);
    return () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", clear); cancelAnimationFrame(frame); clear(); };
  }, []);
  return null;
}
