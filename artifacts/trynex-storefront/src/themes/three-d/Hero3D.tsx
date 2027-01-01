import { useMemo } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { WheelControls } from "@/components/three/WheelControls";
import { prefetchDesignStudio } from "@/lib/prefetch";
import { HERO_CAST, HERO_PHOTOS } from "./cast";
import { StageRing } from "./StageRing";

/** The word rolls over when the next product comes to the front. */
const CraftWord = ({ word }: { word: string }) => <span aria-hidden="true" className="stage-word"><span key={word}>{word}</span></span>;

/** Homepage hero of the 3D Dynamic theme. */
export default function Hero3D() {
  const settings = useSiteSettings();
  const own = useMemo(() => settings.heroTypewriterPhrases?.split("\n").map((word) => word.trim()).filter(Boolean) ?? [], [settings.heroTypewriterPhrases]);
  return (
    <section className="stage-hero" aria-label="Hero" data-testid="hero-3d">
      <div className="stage-beam" aria-hidden="true" />
      <div className="stage-hero-show">
        <StageRing photos={HERO_PHOTOS} every={2.9} fill={[0.6, 0.72]} label="Our products on a turning stage. Use the arrow keys to turn.">
          {(wheel) => {
            const front = HERO_CAST[wheel.front];
            return (
              <>
                <h1 className="stage-hero-title font-display font-black" aria-label="You imagine, we craft T-shirts, hoodies, mugs, caps and gifts">
                  <span aria-hidden="true" className="block">You imagine,</span>
                  <span aria-hidden="true" className="block">we craft</span>
                  <CraftWord word={own.length ? own[wheel.front % own.length] : front.word} />
                </h1>
                <div className="stage-hero-controls">
                  <WheelControls what="product" paused={wheel.paused} onPause={wheel.setPaused} onTurn={wheel.turn} showPause={!wheel.still}>
                    <Link href={front.href} className="stage-label">{front.label}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                  </WheelControls>
                </div>
              </>
            );
          }}
        </StageRing>
      </div>
      <div className="stage-hero-copy">
        <p>{settings.heroSubtitle || "Custom T-shirts, hoodies, mugs, caps and gifts. One piece or 500, delivered to all 64 districts."}</p>
        <div className="stage-actions">
          <Link href="/design-studio" onMouseEnter={prefetchDesignStudio} onTouchStart={prefetchDesignStudio} data-testid="hero-cta-primary" className="press-button press-button-main">Start designing <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
          <Link href={settings.heroCTALink?.trim() || "/products?sort=bestsellers"} data-testid="hero-cta-secondary" className="press-button">{settings.heroCTAText?.trim() || "Shop best sellers"}</Link>
        </div>
      </div>
    </section>
  );
}
