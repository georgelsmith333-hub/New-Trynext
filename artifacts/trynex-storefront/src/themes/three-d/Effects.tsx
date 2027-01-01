import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { sceneFor } from "./scenes";
import { stage } from "./bus";
import { canDraw3D, isLightDevice, wantsStill } from "./support";
import "./theme.css";

const DEEP = ".product-card-3d, .bento-card, .depth-card";

/** One listener tilts whichever card is under the mouse. */
function useCardDepth() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || wantsStill()) return;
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
}

/** The 3D Dynamic theme's shared layer: the studio backdrop, its canvas and card depth. */
export default function Effects() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [path] = useLocation();
  const pathRef = useRef(path);
  pathRef.current = path;
  useCardDepth();

  useEffect(() => {
    let cancelled = false;
    if (!canDraw3D()) { document.documentElement.dataset.stage = "flat"; return () => { delete document.documentElement.dataset.stage; }; }
    // Text and pictures first; the 3D code follows.
    void import("./world").then(({ createWorld }) => {
      if (cancelled || !canvas.current) return;
      stage.world = createWorld(canvas.current, { still: wantsStill(), light: isLightDevice() });
      stage.world.setPaused(stage.paused);
      stage.world.show(sceneFor(pathRef.current));
      document.documentElement.dataset.stage = "live";
    }).catch(() => { document.documentElement.dataset.stage = "flat"; });
    return () => { cancelled = true; stage.world?.dispose(); stage.world = null; delete document.documentElement.dataset.stage; };
  }, []);

  useEffect(() => { stage.world?.show(sceneFor(path)); }, [path]);

  return (
    <div className="stage-backdrop" data-scene={sceneFor(path).id} aria-hidden="true">
      <canvas ref={canvas} className="stage-canvas" />
    </div>
  );
}
