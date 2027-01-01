import { useEffect, useRef, useState } from "react";
import { Rotate3d } from "lucide-react";
import { useStill } from "@/components/three/motion";
import { createDepthStage, type DepthStage } from "./depth";
import { canDraw3D } from "./support";
import "./theme.css";

/** One product that turns under the finger. It covers the photo only when it can really draw. */
export default function Turntable({ photo, name }: { photo: string; name: string }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const still = useStill();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || !canvas.current || !canDraw3D()) return;
    let stage: DepthStage | null = null, frame = 0, seen = false, goal = -16, turn = 26, tilt = 0, tiltGoal = 0, hold = 0;
    let drag: { id: number; x: number; y: number; from: number } | null = null;
    const loop = () => {
      frame = 0;
      if (!stage || !seen || document.hidden) return;
      const now = performance.now();
      if (!drag && now > hold) { goal = still ? -14 : Math.sin(now / 1700) * 22; tiltGoal = 0; }
      turn += (goal - turn) * 0.09; tilt += (tiltGoal - tilt) * 0.09;
      const width = el.clientWidth, height = el.clientHeight, size = Math.min(width, height) * 0.84;
      stage.draw([{ x: 0, z: 0, turn, tilt, shade: 0, size }], { width, height, centre: width / 2, floor: height * 0.9, eye: height * 0.34, distance: 1300 });
      if (!still || drag || Math.abs(goal - turn) > 0.05) frame = requestAnimationFrame(loop);
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
    try { stage = createDepthStage(canvas.current, [photo], { floor: "soft", onChange: () => { setOn(true); wake(); }, onLost: () => setOn(false) }); } catch { return; }
    const down = (event: PointerEvent) => { drag = { id: event.pointerId, x: event.clientX, y: event.clientY, from: turn }; wake(); };
    const move = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      goal = Math.max(-46, Math.min(46, drag.from + (event.clientX - drag.x) * 0.32));
      tiltGoal = event.pointerType === "mouse" ? Math.max(-12, Math.min(12, (event.clientY - drag.y) * 0.08)) : 0;
      wake();
    };
    const up = () => { drag = null; hold = performance.now() + 2200; wake(); };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    const watch = new IntersectionObserver((entries) => { seen = entries[entries.length - 1].isIntersecting; if (seen) wake(); });
    watch.observe(el);
    const sized = new ResizeObserver(wake); sized.observe(el);
    document.addEventListener("visibilitychange", wake);
    return () => {
      el.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); document.removeEventListener("visibilitychange", wake);
      watch.disconnect(); sized.disconnect(); cancelAnimationFrame(frame); stage?.dispose();
    };
  }, [photo, still]);

  return (
    <div ref={box} className="turntable" data-on={on || undefined} aria-hidden="true" title={name} onTouchStart={(event) => event.stopPropagation()} onTouchEnd={(event) => event.stopPropagation()}>
      <canvas ref={canvas} />
      <span className="turntable-hint"><Rotate3d className="h-4 w-4" /> Drag to turn</span>
    </div>
  );
}
