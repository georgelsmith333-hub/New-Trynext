import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useSiteTheme } from "@/themes/SiteTheme";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { prefetchDesignStudio } from "@/lib/prefetch";
import { resetSurface, trackSurface } from "@/lib/surfaceMotion";

const MakerStage = lazy(() => import("@/themes/three-d/MakerStage"));

const PRODUCTS = [
  { id: "tshirt", label: "T-shirt", colors: ["black", "white", "navy", "maroon"], top: "44%", width: "38%", size: 15 },
  { id: "hoodie", label: "Hoodie", colors: ["black", "white", "navy", "burgundy"], top: "50%", width: "32%", size: 12.5 },
  { id: "mug", label: "Mug", colors: ["white"], top: "49%", width: "44%", size: 15 },
] as const;
const SWATCH: Record<string, string> = { black: "#1a1a1a", white: "#f6f5f3", navy: "#1d385c", maroon: "#7b1c1c", burgundy: "#5d1a2a" };
const INKS = ["#ffffff", "#ffb703", "#ff6b35", "#1c1917", "#0f766e"];
const FONTS = [
  { label: "Bold", family: "Outfit, sans-serif", weight: 900, spacing: "-0.03em" },
  { label: "Classic", family: "Georgia, 'Times New Roman', serif", weight: 700, spacing: "0" },
  { label: "Script", family: "'Brush Script MT', 'Segoe Script', cursive", weight: 400, spacing: "0" },
];
const IDEAS = ["Batch 2027", "Ma's Kitchen", "Rahim 10", "বন্ধু চিরকাল"];

/** Type a name and see it on a real product photo, before opening the studio. */
export function LiveMaker({ title }: { title?: string }) {
  const [product, setProduct] = useState<(typeof PRODUCTS)[number]>(PRODUCTS[0]);
  const [color, setColor] = useState<string>("black");
  const [ink, setInk] = useState(INKS[1]);
  const [font, setFont] = useState(FONTS[0]);
  const [text, setText] = useState("Batch 2027");
  const words = text.trim() || "Your text";
  const lines = words.length > 9 && words.includes(" ") ? words.split(/\s+/).reduce<string[]>((all, word) => {
    const last = all[all.length - 1];
    if (last && (last + word).length < 9) all[all.length - 1] = `${last} ${word}`; else all.push(word);
    return all;
  }, []) : [words];
  const longest = Math.max(...lines.map((line) => line.length), 5);
  const size = Math.min(product.size, (product.size * 6.2) / longest) * (lines.length > 3 ? 0.7 : 1);
  const studio = `/design-studio?${new URLSearchParams({ product: product.id, tab: "text", ...(text.trim() ? { text: text.trim() } : {}) })}`;

  const choose = (next: (typeof PRODUCTS)[number]) => {
    setProduct(next);
    if (!(next.colors as readonly string[]).includes(color)) { setColor(next.colors[0]); if (next.id === "mug" && ink === "#ffffff") setInk("#ff6b35"); }
  };

  const flat = (
    <div className="lit-surface relative order-first aspect-square overflow-hidden rounded-[2.5rem] bg-[radial-gradient(circle_at_50%_35%,#ff9a4d,#c2410c_70%)] md:order-last" onPointerMove={trackSurface} onPointerLeave={resetSurface}>
      <div className="photo-fan h-full">
        <div className="photo-fan-inner h-full" style={{ containerType: "inline-size" }}>
          <AnimatePresence initial={false}>
            <motion.img key={`${product.id}-${color}`} src={`/images/maker/${product.id}-${color}.webp`} alt={`${color} ${product.label} with the text ${words}`} width={760} height={760} loading="lazy" decoding="async" draggable={false}
              initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.35)]" />
          </AnimatePresence>
          <div aria-hidden="true" className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center" style={{ left: product.id === "mug" ? "46%" : "50%", top: product.top, width: product.width, color: ink, fontFamily: font.family, fontWeight: font.weight, letterSpacing: font.spacing, fontSize: `${size}cqw`, lineHeight: 1.02 }}>
            {lines.map((line, index) => <span key={index} className="whitespace-nowrap">{line}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
  const is3D = useSiteTheme() === "3d-dynamic";

  return (
    <section className="bg-[#17110d] px-4 py-16 text-white md:py-24" data-testid="section-live-maker" aria-labelledby="live-maker-heading">
      <div className="container-wide mx-auto grid items-center gap-10 md:grid-cols-2 md:px-8 lg:gap-16 lg:px-16">
        {is3D ? (
          <ErrorBoundary section="3D preview" fallback={flat}><Suspense fallback={flat}>
            <MakerStage label={`${color} ${product.label} with the text ${words}`} flat={flat} look={{ product: product.id, color, text: words, ink, font: { family: font.family, weight: font.weight, spacing: font.spacing } }} />
          </Suspense></ErrorBoundary>
        ) : flat}

        <div>
          <h2 id="live-maker-heading" className="font-display text-3xl font-black leading-[1.05] tracking-tight sm:text-5xl">{title || "Type a name. See it on the shirt."}</h2>
          <p className="mt-4 max-w-md text-base leading-7 text-orange-100/80">Try it here, then add photos and artwork in the Design Studio. One piece is enough to order.</p>
          <label className="mt-7 block text-sm font-bold" htmlFor="maker-text">Your text</label>
          <input id="maker-text" value={text} maxLength={28} onChange={(event) => setText(event.target.value)} className="mt-2 h-14 w-full max-w-md rounded-2xl border border-white/15 bg-white/10 px-5 text-lg font-bold text-white placeholder:text-white/40 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-400/50" placeholder="A name, a joke, a batch year" />
          <div className="mt-3 flex flex-wrap gap-2">{IDEAS.map((idea) => <button key={idea} type="button" onClick={() => setText(idea)} className="min-h-10 rounded-full border border-white/15 px-4 text-sm font-semibold text-orange-50 hover:bg-white/10">{idea}</button>)}</div>
          <div className="mt-7 flex flex-wrap gap-x-8 gap-y-5">
            <fieldset><legend className="text-sm font-bold">Product</legend><div className="mt-2 flex rounded-2xl bg-white/10 p-1">{PRODUCTS.map((item) => <button key={item.id} type="button" aria-pressed={item === product} onClick={() => choose(item)} className={`min-h-11 rounded-xl px-4 text-sm font-bold transition-colors ${item === product ? "bg-white text-gray-950" : "text-white/80 hover:text-white"}`}>{item.label}</button>)}</div></fieldset>
            <fieldset><legend className="text-sm font-bold">Letters</legend><div className="mt-2 flex rounded-2xl bg-white/10 p-1">{FONTS.map((item) => <button key={item.label} type="button" aria-pressed={item === font} onClick={() => setFont(item)} className={`min-h-11 rounded-xl px-4 text-sm transition-colors ${item === font ? "bg-white text-gray-950" : "text-white/80 hover:text-white"}`} style={{ fontFamily: item.family, fontWeight: item.weight }}>{item.label}</button>)}</div></fieldset>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-8 gap-y-5">
            {product.colors.length > 1 && <fieldset><legend className="text-sm font-bold">Colour</legend><div className="mt-2 flex gap-2">{product.colors.map((item) => <button key={item} type="button" aria-label={item} aria-pressed={item === color} onClick={() => setColor(item)} className={`h-11 w-11 rounded-full border-2 transition-transform ${item === color ? "scale-110 border-orange-400" : "border-white/25"}`} style={{ background: SWATCH[item] }} />)}</div></fieldset>}
            <fieldset><legend className="text-sm font-bold">Ink</legend><div className="mt-2 flex gap-2">{INKS.map((item, index) => <button key={item} type="button" aria-label={["White", "Gold", "Orange", "Black", "Green"][index]} aria-pressed={item === ink} onClick={() => setInk(item)} className={`h-11 w-11 rounded-full border-2 transition-transform ${item === ink ? "scale-110 border-orange-400" : "border-white/25"}`} style={{ background: item }} />)}</div></fieldset>
          </div>
          <Link href={studio} onMouseEnter={prefetchDesignStudio} onTouchStart={prefetchDesignStudio} className="storefront-motion-target mt-8 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-7 text-base font-black text-gray-950 hover:bg-orange-400 sm:w-auto">Continue in Design Studio <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
          <p className="mt-3 text-sm text-orange-100/60">A quick preview. The studio shows the final print size and position.</p>
        </div>
      </div>
    </section>
  );
}
