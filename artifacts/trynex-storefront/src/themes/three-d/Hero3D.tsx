import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Pause, Play, Rotate3d } from "lucide-react";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { prefetchDesignStudio } from "@/lib/prefetch";
import { pauseStage, stage } from "./bus";
import { wantsStill } from "./support";
import "./theme.css";

const WORDS = ["T-shirts.", "Hoodies.", "Mugs.", "Caps.", "Gifts.", "আপনার ডিজাইন."];

/** Homepage hero of the 3D Dynamic theme. The products are drawn by the canvas behind it. */
export default function Hero3D() {
  const settings = useSiteSettings();
  const words = useMemo(() => {
    const own = settings.heroTypewriterPhrases?.split("\n").map((word) => word.trim()).filter(Boolean) ?? [];
    return own.length ? own : WORDS;
  }, [settings.heroTypewriterPhrases]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(stage.paused);
  const still = useMemo(() => wantsStill(), []);
  const drag = useRef<number | null>(null);

  useEffect(() => {
    if (paused || still || words.length < 2) return;
    const timer = window.setInterval(() => { if (!document.hidden) setIndex((value) => (value + 1) % words.length); }, 2600);
    return () => window.clearInterval(timer);
  }, [paused, still, words.length]);

  return (
    <section className="hero-3d relative" aria-label="Hero" data-testid="hero-3d">
      <div className="container-wide relative z-10 grid h-full items-center md:grid-cols-[1.05fr_1fr]">
        <div className="hero-3d-copy">
          <h1 className="font-display font-black text-white" aria-label={`You imagine, we craft ${words.join(" ")}`}>
            <span aria-hidden="true" className="block">You imagine,</span>
            <span aria-hidden="true" className="block">we craft</span>
            <span aria-hidden="true" className="hero-3d-word"><span key={words[index % words.length]} className="hero-3d-word-in">{words[index % words.length]}</span></span>
          </h1>
          <p className="mt-5 max-w-md text-base font-semibold leading-7 text-[#2a1003] sm:text-lg">{settings.heroSubtitle || "Custom T-shirts, hoodies, mugs, caps and gifts. Order 1 piece or 500, delivered to all 64 districts."}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/design-studio" onMouseEnter={prefetchDesignStudio} onTouchStart={prefetchDesignStudio} data-testid="hero-cta-primary" className="solid-button bg-[#1d0f07] px-7 text-white" style={{ "--edge": "#000" } as React.CSSProperties}>Start designing <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
            <Link href={settings.heroCTALink?.trim() || "/products?sort=bestsellers"} data-testid="hero-cta-secondary" className="solid-button bg-white px-7 text-[#1d0f07]" style={{ "--edge": "#d9b79f" } as React.CSSProperties}>{settings.heroCTAText?.trim() || "Shop best sellers"}</Link>
          </div>
          <div className="hero-3d-bar">
            <span className="hero-3d-hint"><Rotate3d className="h-4 w-4" aria-hidden="true" /> Drag the product to turn it</span>
            <button type="button" onClick={() => { pauseStage(!paused); setPaused(!paused); }} aria-label={paused ? "Play the movement" : "Pause the movement"} className="grid h-11 w-11 place-items-center rounded-full bg-white text-[#1d0f07]">{paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}</button>
          </div>
        </div>
        <div className="hero-3d-grab" aria-hidden="true"
          onPointerDown={(event) => { drag.current = event.clientX; event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerMove={(event) => { if (drag.current === null) return; stage.world?.spin(event.clientX - drag.current); drag.current = event.clientX; }}
          onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
          <div className="hero-3d-flat"><img src="/images/maker/hoodie-navy.webp" alt="" width={760} height={760} /><img src="/images/maker/tshirt-white.webp" alt="" width={760} height={760} /><img src="/images/maker/mug-white.webp" alt="" width={760} height={760} /></div>
        </div>
      </div>
    </section>
  );
}
