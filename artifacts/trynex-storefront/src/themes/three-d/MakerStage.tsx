import { useEffect, useRef, useState, type ReactNode } from "react";
import { Rotate3d } from "lucide-react";
import { createMaker, type Maker, type MakerLook } from "./maker";
import { canDraw3D, wantsStill } from "./support";

/** A turning 3D product with the customer's text on it. `flat` is shown when 3D is not possible. */
export default function MakerStage({ look, label, flat }: { look: MakerLook; label: string; flat: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const maker = useRef<Maker | null>(null);
  const latest = useRef(look);
  const [state, setState] = useState<"waiting" | "ready" | "flat">(() => (canDraw3D() ? "waiting" : "flat"));
  latest.current = look;

  useEffect(() => {
    if (state === "flat" || !box.current) return;
    let made: Maker | null = null;
    // Built when the section comes near and dropped when it is far away again.
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !made && canvas.current) {
        try {
          made = maker.current = createMaker(canvas.current, wantsStill());
          void made.set(latest.current).then(() => setState("ready"), () => setState("flat"));
        } catch { setState("flat"); }
      }
    }, { rootMargin: "300px" });
    watch.observe(box.current);
    return () => { watch.disconnect(); made?.dispose(); maker.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const key = JSON.stringify(look);
  useEffect(() => {
    const timer = window.setTimeout(() => void maker.current?.set(latest.current).catch(() => undefined), 90);
    return () => window.clearTimeout(timer);
  }, [key]);

  const drag = useRef<number | null>(null);
  if (state === "flat") return <>{flat}</>;
  return (
    <div ref={box} className="stage-3d relative order-first aspect-square overflow-hidden rounded-[2.5rem] md:order-last"
      onPointerDown={(event) => { drag.current = event.clientX; event.currentTarget.setPointerCapture(event.pointerId); }}
      onPointerMove={(event) => { if (drag.current === null) return; maker.current?.turnBy(event.clientX - drag.current); drag.current = event.clientX; }}
      onPointerUp={() => { drag.current = null; maker.current?.release(); }}
      onPointerCancel={() => { drag.current = null; maker.current?.release(); }}>
      <canvas ref={canvas} role="img" aria-label={label} className={`h-full w-full transition-opacity duration-500 ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
      <span className="pointer-events-none absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/35 px-4 py-2 text-sm font-bold text-white"><Rotate3d className="h-4 w-4" aria-hidden="true" /> Drag to turn</span>
    </div>
  );
}
