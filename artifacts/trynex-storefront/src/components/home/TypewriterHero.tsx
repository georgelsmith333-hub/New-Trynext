import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, Pen, Zap, Truck, Layers, ShieldCheck, Sparkles,
} from "lucide-react";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { HeroWall } from "./HeroWall";
import { shouldRotatePhrases, toLocalPoint, toTilt } from "./heroMotion";

const DEFAULT_PHRASES: string[] = [
  "T-Shirts.",
  "Short Sleeve.",
  "Long Sleeve.",
  "Caps.",
  "Hoodies.",
  "Mugs.",
  "Water Bottles.",
  "Custom Gifts.",
  "আপনার ডিজাইন.",
];


function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mql.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);
  return reduced;
}

// Localized ambient spotlight for the hero only. Never attaches to
// document/body/window — only to this section's own element — and never
// triggers a React re-render on pointer movement (CSS vars written
// directly via ref, rAF-throttled). Fine-pointer mouse hover gets a
// following glow; coarse-pointer touch gets a brief tap glow instead of
// continuous tracking; reduced motion gets neither (see .hero-spotlight
// in index.css, which also hard-disables via @media).
function useHeroSpotlight(enabled: boolean) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const section = sectionRef.current;
    const spotlight = spotlightRef.current;
    if (!section || !spotlight) return;

    const fineHover = typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let raf = 0;
    let pending: { x: number; y: number } | null = null;
    let fadeTimer: number | undefined;

    let pendingTilt = { x: 0, y: 0 };

    const flush = () => {
      raf = 0;
      if (!pending) return;
      spotlight.style.setProperty("--spot-x", `${pending.x}px`);
      spotlight.style.setProperty("--spot-y", `${pending.y}px`);
      // Depth variables live on the hero section only (never body/html).
      section.style.setProperty("--hero-tilt-x", pendingTilt.x.toFixed(3));
      section.style.setProperty("--hero-tilt-y", pendingTilt.y.toFixed(3));
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = section.getBoundingClientRect();
      pending = toLocalPoint(rect, e.clientX, e.clientY);
      pendingTilt = toTilt(rect, e.clientX, e.clientY);
      spotlight.style.setProperty("--spot-opacity", "1");
      if (!raf) raf = window.requestAnimationFrame(flush);
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      spotlight.style.setProperty("--spot-opacity", "0");
      section.style.setProperty("--hero-tilt-x", "0");
      section.style.setProperty("--hero-tilt-y", "0");
    };
    const onTouchTap = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      const rect = section.getBoundingClientRect();
      const local = toLocalPoint(rect, e.clientX, e.clientY);
      spotlight.style.setProperty("--spot-x", `${local.x}px`);
      spotlight.style.setProperty("--spot-y", `${local.y}px`);
      spotlight.style.setProperty("--spot-opacity", "1");
      window.clearTimeout(fadeTimer);
      fadeTimer = window.setTimeout(() => spotlight.style.setProperty("--spot-opacity", "0"), 550);
    };

    if (fineHover) {
      section.addEventListener("pointermove", onMove, { passive: true });
      section.addEventListener("pointerleave", onLeave, { passive: true });
    }
    // Touch tap glow is independent of the fine-hover check above —
    // a hybrid device (touchscreen laptop) can have both capabilities.
    section.addEventListener("pointerdown", onTouchTap, { passive: true });

    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("pointerdown", onTouchTap);
      if (raf) window.cancelAnimationFrame(raf);
      window.clearTimeout(fadeTimer);
    };
  }, [enabled]);

  return { sectionRef, spotlightRef };
}

// True while the page is visible and the given element is on screen.
function useVisibility(ref: { current: HTMLElement | null }) {
  const [inView, setInView] = useState(true);
  const [hidden, setHidden] = useState(
    () => typeof document !== "undefined" && document.visibilityState === "hidden",
  );
  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return { inView, hidden };
}

function usePhraseRotation(phrases: string[], enabled: boolean, holdMs = 2300) {
  const safe = phrases.length > 0 ? phrases : [""];
  const [index, setIndex] = useState(0);

  useEffect(() => setIndex(0), [phrases]);

  useEffect(() => {
    if (!enabled || safe.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % safe.length);
    }, holdMs);
    return () => window.clearInterval(timer);
  }, [enabled, holdMs, safe.length]);

  return safe[index % safe.length];
}



export function TypewriterHero() {
  const settings = useSiteSettings();
  const reduced = usePrefersReducedMotion();

  const phrases = useMemo(() => {
    const custom = (settings.heroTypewriterPhrases || "")
      .split("\n")
      .map((p) => p.trim())
      .filter(Boolean);
    return custom.length > 0 ? custom : DEFAULT_PHRASES;
  }, [settings.heroTypewriterPhrases]);
  const { sectionRef, spotlightRef } = useHeroSpotlight(!reduced);

  // Complete phrases rotate on every device with no mouse or hover needed.
  // Rotation pauses when the tab is hidden or the hero is off screen, and is
  // static under reduced motion (WCAG 2.2.2: no automatic updates without a
  // way to stop them), showing the first complete phrase.
  const { inView, hidden } = useVisibility(sectionRef);
  const rotating = shouldRotatePhrases({
    reducedMotion: reduced,
    documentHidden: hidden,
    heroInView: inView,
    phraseCount: phrases.length,
  });
  const activePhrase = usePhraseRotation(phrases, rotating);

  // Lightweight scroll-driven parallax for the background blob layer.
  const bgRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const y = Math.min(window.scrollY, 600) * 0.18;
        if (bgRef.current) bgRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [reduced]);

  // Phrase-level live region: announce only completed phrase changes.
  const [announcedPhrase, setAnnouncedPhrase] = useState(phrases[0] ?? "");
  useEffect(() => {
    if (reduced) {
      setAnnouncedPhrase(phrases[0] ?? "");
      return;
    }
    const current = phrases.find(p => p === activePhrase);
    if (current && current !== announcedPhrase) setAnnouncedPhrase(current);
  }, [activePhrase, phrases, reduced, announcedPhrase]);

  const background = settings.heroImageUrl
    ? `url(${settings.heroImageUrl}) center/cover no-repeat`
    : settings.heroGradient
      ? settings.heroGradient
      : "linear-gradient(145deg, #FFFCF8 0%, #FFF6ED 35%, #FFEEDE 65%, #FFF2E4 100%)";

  const headlineFallback = phrases[0] ?? "T-Shirts.";

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden pb-8 md:pb-16"
      style={{ paddingTop: "calc(var(--announcement-height, 0px) + 4.25rem + clamp(0.75rem, 3vw, 2rem))" }}
      aria-label="Hero"
    >
      {/* Hidden phrase-level live region for assistive tech */}
      <span
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: "absolute", width: 1, height: 1, padding: 0, margin: -1,
          overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap", border: 0,
        }}
      >
        We craft {announcedPhrase}
      </span>

      {/* Background w/ micro-parallax */}
      <div
        ref={bgRef}
        className="absolute inset-0 will-change-transform"
        style={{ background }}
        aria-hidden="true"
      />

      {/* Soft ambient blobs + dot grid */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full blur-[80px] opacity-40"
          style={{ background: "radial-gradient(circle, rgba(251,133,0,0.55), transparent 70%)" }}
        />
        <div
          className="absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full blur-[80px] opacity-30"
          style={{ background: "radial-gradient(circle, rgba(232,93,4,0.45), transparent 70%)" }}
        />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "radial-gradient(circle, var(--color-primary) 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }}
        />
        <div ref={spotlightRef} className="hero-spotlight" />
      </div>

      <div className="relative z-10 w-full container-wide grid grid-cols-1 md:grid-cols-[1.1fr_1fr] gap-6 md:gap-8 lg:gap-12 items-center">

        {/* ── LEFT: copy ── */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left min-w-0 w-full">

          {/* Headline */}
          <h1
            aria-label={`You Imagine, We Craft ${activePhrase || headlineFallback}`}
            className="font-display font-black leading-[1.02] mb-4 sm:mb-5 text-gray-900"
            style={{
              fontSize: "clamp(2.6rem, 6.4vw, 5.5rem)",
              letterSpacing: "-0.03em",
            }}
          >
            <span style={{ display: "block" }}>You Imagine,</span>
            <span style={{ display: "block" }}>
              <span
                style={{
                  background: "linear-gradient(135deg, var(--color-primary) 0%, #FB8500 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                We Craft
              </span>{" "}
              <span
                aria-hidden="true"
                className="hero-phrase-slot"
                style={{ display: "inline-grid", minHeight: "1.12em", maxWidth: "100%", verticalAlign: "baseline" }}
              >
                <AnimatePresence initial={false} mode="wait">
                  <motion.span
                    key={activePhrase}
                    initial={reduced ? false : { opacity: 0, y: 12, filter: "blur(5px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={reduced ? undefined : { opacity: 0, y: -12, filter: "blur(5px)" }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="hero-phrase"
                    style={{
                      gridArea: "1 / 1",
                      background: "linear-gradient(100deg, var(--color-primary) 0%, #FB8500 48%, #F97316 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                      fontStyle: "italic",
                      letterSpacing: "-0.035em",
                      filter: "drop-shadow(0 7px 16px rgba(232,93,4,0.16))",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {activePhrase || headlineFallback}
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>
          </h1>

          {/* Subtitle */}
          <motion.p
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-sm sm:text-lg text-gray-600 w-full max-w-xl mb-6 leading-relaxed"
          >
            {settings.heroSubtitle ||
              "Custom T-shirts, long sleeves, hoodies, mugs and caps. Order 1 piece or 500, delivered to all 64 districts."}
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-2.5 sm:gap-3 w-full sm:w-auto md:w-full lg:w-auto mb-1 md:mb-6"
          >
            <Link
              href="/design-studio"
              className="storefront-motion-target group inline-flex items-center justify-center gap-2 px-7 sm:px-9 py-3.5 sm:py-4 rounded-2xl font-bold text-white text-[0.95rem] sm:text-base transition-transform active:scale-95 hover:-translate-y-0.5 relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, var(--color-primary), #FB8500)",
                boxShadow: "0 12px 32px rgba(232,93,4,0.38)",
              }}
              data-testid="hero-cta-primary"
            >
              <span
                className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity"
                style={{ background: "linear-gradient(120deg, transparent, white, transparent)" }}
                aria-hidden="true"
              />
              <Pen className="w-4 h-4 sm:w-[1.05rem] sm:h-[1.05rem] relative" />
              <span className="relative">Start Designing</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 relative transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href={settings.heroCTALink?.trim() || "/products?sort=bestsellers"}
              className="storefront-motion-target inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-bold text-gray-800 text-[0.95rem] sm:text-base bg-white/90 backdrop-blur-sm border-2 border-gray-200 hover:border-orange-300 hover:text-orange-600 hover:shadow-lg transition-all"
              data-testid="hero-cta-secondary"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              {settings.heroCTAText?.trim() || "Shop Best Sellers"}
            </Link>
          </motion.div>

          {/* Trust chips */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="w-full flex flex-wrap gap-1 sm:gap-2.5 justify-center md:justify-start mb-1 sm:mb-7"
          >
            {[
              { icon: Zap, label: "Hurry-up Orders" },
              { icon: Truck, label: "64 Districts" },
              { icon: Layers, label: "No Minimum" },
              { icon: ShieldCheck, label: "25% Advance Only" },
            ].map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold bg-white/85 backdrop-blur-sm"
                style={{ border: "1px solid rgba(232,93,4,0.18)", color: "#444" }}
              >
                <Icon className="w-3.5 h-3.5 text-orange-500" aria-hidden="true" />
                {label}
              </span>
            ))}
          </motion.div>

        </div>

        <HeroWall still={reduced || !inView || hidden} />
      </div>

    </section>
  );
}
