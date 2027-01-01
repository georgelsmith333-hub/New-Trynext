import { useRef } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { WheelControls } from "@/components/three/WheelControls";
import { coverSpot } from "@/components/three/wheel";
import { useStill } from "@/components/three/motion";
import { useWheel } from "@/components/three/useWheel";
import type { HamperIdea } from "@/data/hamperIdeas";
import { HOME_HAMPERS } from "./homeHampers";

/** Gift hampers that slide sideways in depth: one in front, the rest standing behind it. */
export function HamperSlider({ items = HOME_HAMPERS, title = "Gift hampers, ready to send", text = "Flowers, chocolate, balloons and a printed gift in one box. Choose an idea and change what you like.", compact = false }: { items?: readonly HamperIdea[]; title?: string; text?: string; compact?: boolean }) {
  const stage = useRef<HTMLUListElement>(null);
  const still = useStill();
  const wheel = useWheel(stage, { count: items.length, every: 3.4, still, spot: (d, { card }) => coverSpot(d, card) });
  const front = items[wheel.front] ?? items[0];

  return (
    <section className={`hamper-slider ${compact ? "hamper-slider-compact" : ""}`} data-testid="section-gifts" aria-labelledby="gift-heading">
      <div className="container-wide mx-auto flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <h2 id="gift-heading" className="font-display text-3xl font-black leading-[1.05] tracking-tight text-gray-950 sm:text-5xl">{title}</h2>
          <p className="mt-3 text-base leading-7 text-gray-700">{text}</p>
        </div>
        {!compact && <Link href="/hampers" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-orange-800 hover:text-orange-900">All gift hampers <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
      </div>
      <ul ref={stage} className="cover-stage" role="group" aria-label="Gift hampers. Use the arrow keys to slide." tabIndex={0}>
        {items.map((hamper, index) => (
          <li key={hamper.slug} data-wheel-card className="cover-card">
            <Link href="/hampers#ideas" draggable={false} tabIndex={index === wheel.front ? 0 : -1} aria-hidden={index !== wheel.front} aria-label={`${hamper.name}, from ৳${hamper.price?.toLocaleString("en-US")}`}
              onClick={(event) => { if (index !== wheel.front) { event.preventDefault(); wheel.show(index); } }}>
              <img src={wheel.near ? hamper.imageUrl : undefined} alt="" width={1000} height={753} decoding="async" draggable={false} />
            </Link>
          </li>
        ))}
      </ul>
      <div className="container-wide mx-auto">
        <p className="mb-5 min-h-[3.6rem] text-center"><span className="block font-display text-xl font-black leading-tight text-gray-950">{front.name}</span><span className="mt-1 block text-base font-bold text-orange-800">From ৳{front.price?.toLocaleString("en-US")}</span></p>
        <WheelControls what="hamper" paused={wheel.paused} onPause={wheel.setPaused} onTurn={wheel.turn} showPause={!still} />
      </div>
    </section>
  );
}
