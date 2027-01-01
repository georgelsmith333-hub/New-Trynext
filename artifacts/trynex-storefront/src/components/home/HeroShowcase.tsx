import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Pause, Play, ShieldCheck, Truck } from "lucide-react";
import { cutoutUrl } from "@/data/cutouts";

/** The six product families: the plain product on one side of the card, a finished print on the other. */
export const HERO_FAMILIES = [
  { plain: "blank-hoodie", printed: "draft-hoodie-river-runner", label: "Custom Hoodie", badge: "Best Seller", badgeColor: "#C2410C", tint: "#E3EEF0", href: "/products?category=hoodies&sort=bestsellers" },
  { plain: "blank-water-bottle", printed: "draft-white-sublimation-water-bottle-daily-reset", label: "Water Bottle", badge: "New", badgeColor: "#0369A1", tint: "#FFE6CC", href: "/products?category=water-bottles&sort=newest" },
  { plain: "blank-t-shirt", printed: "draft-short-sleeve-t-shirt-sunset-over-bengal", label: "Custom T-Shirt", badge: "Top Pick", badgeColor: "#047857", tint: "#FFDCCB", href: "/products?category=t-shirts&sort=bestsellers" },
  { plain: "blank-cap", printed: "draft-cap-bengal-wave", label: "Custom Cap", badge: "Trending", badgeColor: "#6D28D9", tint: "#EEF0DC", href: "/products?category=caps&sort=newest" },
  { plain: "blank-long-sleeve", printed: "draft-long-sleeve-shirt-rainy-day-club", label: "Long Sleeve", badge: "New", badgeColor: "#1D4ED8", tint: "#DFEAF3", href: "/products?category=long-sleeve-shirts&sort=newest" },
  { plain: "blank-mug", printed: "draft-mug-morning-dhaka", label: "Custom Mug", badge: "Popular", badgeColor: "#7E22CE", tint: "#FFE9C9", href: "/products?category=mugs&sort=bestsellers" },
] as const;

const COUNT = HERO_FAMILIES.length;
/** The order in which the cards turn, so the next one is never beside the last. */
const ORDER = [1, 3, 5, 2, 0, 4];

/** Half turns card `index` has made after `step` turns; every other card starts on its printed side. */
export function halfTurns(index: number, step: number): number {
  const place = ORDER.indexOf(index);
  return (index % 2 === 0 ? 1 : 0) + Math.floor((step + COUNT - 1 - place) / COUNT);
}

export function HeroShowcase({ still, paused, onPause }: { still: boolean; paused: boolean; onPause: (paused: boolean) => void }) {
  const [step, setStep] = useState(0);
  const moving = !still && !paused;
  useEffect(() => {
    if (!moving) return;
    const timer = window.setInterval(() => setStep((value) => value + 1), 1700);
    return () => window.clearInterval(timer);
  }, [moving]);

  return (
    <div className="hero-depth hero-showcase w-full md:ml-auto md:max-w-xl" data-testid="hero-showcase">
      <ul className="grid grid-cols-3 gap-2.5 sm:gap-3.5 lg:gap-4">
        {HERO_FAMILIES.map((family, index) => (
          <li key={family.label} className="hero-card-slot" style={{ "--n": index } as React.CSSProperties}>
            <Link href={family.href} aria-label={`Browse ${family.label}`} className="hero-card">
              <span className="hero-card-turn" style={{ transform: `rotateY(${halfTurns(index, step) * 180}deg)` }}>
                {(["plain", "printed"] as const).map((side) => (
                  <span key={side} className="hero-card-face" data-side={side} style={{ "--tint": family.tint } as React.CSSProperties}>
                    <span className="hero-card-badge" style={{ background: family.badgeColor }}>{family.badge}</span>
                    <img src={cutoutUrl(family[side], "small")} alt="" width={360} height={360} decoding="async" fetchPriority={index < 3 ? "high" : "auto"} draggable={false} className="hero-card-photo" />
                    <span className="hero-card-label">{family.label}</span>
                  </span>
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-orange-200/60 bg-white py-1.5 pl-3 pr-1.5 shadow-[0_6px_22px_rgba(232,93,4,0.1)] sm:mt-4 sm:pl-5">
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-gray-700 sm:text-xs"><ShieldCheck className="h-3.5 w-3.5 shrink-0 text-green-700" aria-hidden="true" /> Secure ordering</span>
        <span className="hidden text-xs font-black text-gray-800 min-[420px]:inline">Custom design support</span>
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-orange-700 sm:text-xs"><Truck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Nationwide delivery</span>
        {!still && <button type="button" onClick={() => onPause(!paused)} aria-label={paused ? "Play the movement" : "Pause the movement"} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-gray-700 hover:bg-orange-50">{paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}</button>}
      </div>
    </div>
  );
}
