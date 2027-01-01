import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { HAMPER_IDEAS } from "@/data/hamperIdeas";
import { wantsStill } from "./support";

const ITEMS = HAMPER_IDEAS.filter((item) => item.imageUrl && item.price).slice(0, 10);
const STEP = 360 / ITEMS.length;

/** Gift hampers on a turntable: drag, use the arrows, or just scroll past. */
export default function GiftRing() {
  const section = useRef<HTMLElement>(null);
  const ring = useRef<HTMLUListElement>(null);
  const motion = useRef({ angle: 0, target: 0, scroll: 0, frame: 0 });
  const [front, setFront] = useState(0);

  const draw = useCallback(() => {
    const m = motion.current;
    m.frame = 0;
    const goal = m.target + m.scroll;
    m.angle += (goal - m.angle) * (wantsStill() ? 1 : 0.12);
    ring.current?.style.setProperty("--spin", `${m.angle.toFixed(2)}deg`);
    ring.current?.childNodes.forEach((node, index) => {
      const facing = Math.cos(((index * STEP + m.angle) * Math.PI) / 180);
      (node as HTMLElement).style.setProperty("--facing", facing.toFixed(3));
    });
    setFront(((Math.round(-m.angle / STEP) % ITEMS.length) + ITEMS.length) % ITEMS.length);
    if (Math.abs(goal - m.angle) > 0.05) m.frame = requestAnimationFrame(draw);
  }, []);
  const wake = useCallback(() => { if (!motion.current.frame) motion.current.frame = requestAnimationFrame(draw); }, [draw]);
  const turn = (steps: number) => { motion.current.target = Math.round((motion.current.target + motion.current.scroll) / STEP) * STEP - motion.current.scroll + steps * STEP; wake(); };

  useEffect(() => {
    const onScroll = () => {
      const rect = section.current?.getBoundingClientRect();
      if (!rect || rect.bottom < 0 || rect.top > window.innerHeight || wantsStill()) return;
      motion.current.scroll = ((rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight) * 55;
      wake();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    wake();
    const m = motion.current;
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(m.frame); m.frame = 0; };
  }, [wake]);

  const drag = useRef<{ x: number; moved: number } | null>(null);
  return (
    <section ref={section} className="gift-ring overflow-hidden bg-[#fff3ec] px-4 pb-14 pt-16 md:pb-20 md:pt-24" data-testid="section-gifts" aria-labelledby="gift-heading">
      <div className="container-wide mx-auto md:px-8 lg:px-16">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-xl">
            <h2 id="gift-heading" className="font-display text-3xl font-black leading-[1.05] tracking-tight text-gray-950 sm:text-5xl">Send more than a shirt</h2>
            <p className="mt-3 text-base leading-7 text-gray-700">Flowers, chocolate, balloons and a printed gift in one box. Choose an idea, change what you like.</p>
          </div>
          <Link href="/hampers" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-orange-800 hover:text-orange-900">All gift hampers <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </div>
      <div className="gift-ring-stage"
        onPointerDown={(event) => { drag.current = { x: event.clientX, moved: 0 }; }}
        onPointerMove={(event) => { if (!drag.current) return; const dx = event.clientX - drag.current.x; drag.current = { x: event.clientX, moved: drag.current.moved + Math.abs(dx) }; motion.current.target += dx * 0.25; wake(); }}
        onPointerUp={() => { if (drag.current && drag.current.moved > 6) turn(0); window.setTimeout(() => { drag.current = null; }, 0); }}
        onPointerLeave={() => { if (drag.current) { turn(0); drag.current = null; } }}
        onClickCapture={(event) => { if (drag.current && drag.current.moved > 6) { event.preventDefault(); event.stopPropagation(); } }}>
        <ul ref={ring} className="gift-ring-items" style={{ "--count": ITEMS.length } as React.CSSProperties}>
          {ITEMS.map((item, index) => (
            <li key={item.slug} style={{ "--at": `${index * STEP}deg` } as React.CSSProperties}>
              <Link href="/hampers#ideas" draggable={false} onFocus={() => { motion.current.target = -index * STEP - motion.current.scroll; wake(); }} className="block overflow-hidden rounded-[1.75rem] bg-white">
                <img src={item.imageUrl} alt={item.name} width={1000} height={753} loading="lazy" decoding="async" draggable={false} className="aspect-[4/3] w-full object-cover" />
                <span className="flex items-center justify-between gap-3 p-4"><span className="font-display text-base font-black leading-tight text-gray-950">{item.name}</span><span className="shrink-0 text-sm font-bold text-gray-700">From ৳{item.price!.toLocaleString("en-US")}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-2 flex items-center justify-center gap-4">
        <button type="button" onClick={() => turn(1)} aria-label="Previous hamper" className="grid h-12 w-12 place-items-center rounded-full bg-white text-gray-950 shadow-md"><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
        <p className="min-w-[12rem] text-center font-display text-lg font-black text-gray-950" aria-live="polite">{ITEMS[front]?.name}</p>
        <button type="button" onClick={() => turn(-1)} aria-label="Next hamper" className="grid h-12 w-12 place-items-center rounded-full bg-white text-gray-950 shadow-md"><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
      </div>
    </section>
  );
}
