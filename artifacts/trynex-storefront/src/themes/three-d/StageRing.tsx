import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { around, ringSpot } from "@/components/three/wheel";
import { useStill } from "@/components/three/motion";
import { useWheel } from "@/components/three/useWheel";
import { cutoutUrl } from "@/data/cutouts";
import { createDepthStage, standing, type DepthStage } from "./depth";
import { canDraw3D } from "./support";
import "./theme.css";

interface Props {
  photos: readonly string[];
  /** Seconds each product stays in front; 0 leaves the turning to the visitor. */
  every?: number;
  label: string;
  /** Width of a product as a part of the stage: [of its width, of its height]. */
  fill?: [number, number];
  children?: (wheel: ReturnType<typeof useWheel> & { still: boolean }) => ReactNode;
}

/** Real product photos, in real depth, on a turning stage. Plain photos take over where 3D cannot be drawn. */
export function StageRing({ photos, every = 0, label, fill = [0.62, 0.76], children }: Props) {
  const still = useStill();
  const room = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), engine = useRef<DepthStage | null>(null);
  const [deep, setDeep] = useState(false);
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  /** A stage that does not turn by itself moves a little when it appears or is touched, then rests. */
  const until = useRef(0);
  const count = photos.length;
  const alike = photos.every((photo) => standing(photo) === standing(photos[0]));
  const radius = (width: number, card: number) => Math.min(width * 0.44, card * (count > 4 ? 1.3 : 0.95));

  const draw = useCallback((position: number) => {
    const el = room.current;
    if (!el || !engine.current) return;
    const width = el.clientWidth, height = el.clientHeight, p = pointer.current;
    const card = Math.min(width * fill[0], height * fill[1], 560);
    p.sx += (p.x - p.sx) * 0.07; p.sy += (p.y - p.sy) * 0.07;
    const now = performance.now(), rest = every ? 1 : Math.min(1, Math.max(0, (until.current - now) / 1600));
    const sway = still ? 0 : Math.sin(now / 1500) * 10 * rest;
    engine.current.draw(photos.map((photo, index) => {
      const d = around(index - position, count), spot = ringSpot(d, count, radius(width, card)), near = Math.max(0, 1 - Math.abs(d));
      return { x: spot.x, z: spot.z * 0.62, turn: spot.turn * 1.25 + (near * 0.7 + 0.3) * sway + p.sx * 15, tilt: p.sy * 5, shade: Math.min(0.9, spot.shade * 1.05), size: card * (alike ? 1 : standing(photo)) };
    }), { width, height, centre: width / 2, floor: height * 0.88, eye: height * 0.26, distance: Math.max(900, width * 1.7) });
  }, [photos, alike, count, every, still, fill[0], fill[1]]);

  const alive = useCallback(() => every > 0 || performance.now() < until.current, [every]);
  const wheel = useWheel(room, { count, every, alive, still, onDraw: deep ? draw : undefined, spot: (d, { stage: width, card }) => ringSpot(d, count, radius(width, card)) });
  const wake = useRef(wheel.wake);
  wake.current = wheel.wake;

  useEffect(() => {
    if (!canvas.current || !canDraw3D()) return;
    try {
      engine.current = createDepthStage(canvas.current, photos, {
        floor: "mirror",
        onChange: () => { if (engine.current?.ready()) setDeep(true); wake.current(); },
        onLost: () => setDeep(false),
      });
    } catch { engine.current = null; }
    return () => { engine.current?.dispose(); engine.current = null; setDeep(false); };
  }, [photos]);

  useEffect(() => {
    const el = room.current;
    if (!el || every) return;
    const stir = () => { until.current = performance.now() + 6000; wake.current(); };
    const seen = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) stir(); });
    seen.observe(el);
    el.addEventListener("pointerdown", stir); el.addEventListener("pointerenter", stir);
    return () => { seen.disconnect(); el.removeEventListener("pointerdown", stir); el.removeEventListener("pointerenter", stir); };
  }, [every]);

  useEffect(() => {
    if (still || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (event: PointerEvent) => { pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2; pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2; until.current = Math.max(until.current, performance.now() + 1400); wake.current(); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [still]);

  return (
    <>
      <div ref={room} className="stage-room" role="group" tabIndex={0} aria-label={label}>
        <canvas ref={canvas} aria-hidden="true" data-on={deep || undefined} />
        {!deep && <ul aria-hidden="true" className="stage-flat">{photos.map((photo) => <li key={photo} data-wheel-card><img src={cutoutUrl(photo, "small")} alt="" width={360} height={360} draggable={false} /></li>)}</ul>}
      </div>
      {children?.({ ...wheel, still })}
    </>
  );
}
