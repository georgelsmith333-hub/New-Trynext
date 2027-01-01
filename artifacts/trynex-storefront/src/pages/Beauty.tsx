import { rise } from "@/lib/rise";
import { GeneralOnly, PageIntro } from "@/themes/PageIntro";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, Minus, Plus, Search, X } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { RevealSection } from "@/components/RevealSection";
import { EnquiryBar } from "@/components/enquiry/EnquiryBar";
import { enquiryMessage, useEnquiry } from "@/components/enquiry/useEnquiry";
import { BEAUTY_CATEGORIES, BEAUTY_NEEDS, BEAUTY_PRODUCTS, BEAUTY_TONES, type BeautyCategory, type BeautyNeed, type BeautyProduct } from "@/data/beautyProducts";
import { useCatalog } from "@/lib/catalogExtras";
import { resetSurface, trackSurface } from "@/lib/surfaceMotion";
import { formatPrice } from "@/lib/utils";

const FAQS = [
  { q: "Is the price final?", a: "Prices follow the Bangladeshi market and import cost, so they can change. We confirm the exact price and stock on WhatsApp before you pay. Add what you like to your list and send it in one message." },
  { q: "How can I check that a product is genuine?", a: "Ask us for photos of the actual pack, the batch number and the expiry date before you pay. When the parcel arrives, compare the seal and the batch on the box with the batch on the product." },
  { q: "Do you sell whitening or fairness creams?", a: "No. Bangladesh authorities found dangerous mercury in several popular whitening creams and banned them. We leave that whole group out." },
  { q: "Which product should I start with?", a: "A gentle cleanser, a moisturiser and a sunscreen. Use them for two weeks before you add a serum, and add only one new product at a time." },
  { q: "Can you treat acne or a skin disease?", a: "No. These are cosmetics, not medicine. Please see a dermatologist for painful acne, spreading patches, infections or a reaction to a product." },
];

const PAGE = 24;
const FAN = ["ordinary-rosehip", "cerave-cream", "maybelline-matte-ink", "nivea-soft", "simple-facial-wash"].map((slug) => BEAUTY_PRODUCTS.find((item) => item.slug === slug)!);
const FAN_STYLE = [
  "left-0 top-[8%] w-[44%] -rotate-6", "left-[30%] top-0 z-10 w-[46%] rotate-2", "left-[60%] top-[14%] w-[40%] rotate-6",
  "left-[48%] top-[50%] z-20 w-[46%] rotate-3", "left-[6%] top-[50%] z-10 w-[44%] -rotate-3",
];

const chip = (active: boolean) =>
  `min-h-11 shrink-0 rounded-full px-4 text-sm font-bold transition-colors ${active ? "bg-gray-950 text-white" : "bg-white text-gray-700 ring-1 ring-gray-200 hover:ring-orange-400"}`;

export default function Beauty() {
  const { beauty: products } = useCatalog();
  const [category, setCategory] = useState<BeautyCategory | "all">("all");
  const [need, setNeed] = useState<BeautyNeed | null>(null);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<BeautyProduct | null>(() => BEAUTY_PRODUCTS.find((item) => item.slug === new URLSearchParams(window.location.search).get("item")) ?? null);
  const enquiry = useEnquiry("trynext_beauty_list");
  useEffect(() => setLimit(PAGE), [category, need, query]);

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return products.filter((item) =>
      (category === "all" || item.category === category) &&
      (!need || item.needs.includes(need)) &&
      words.every((word) => `${item.brand} ${item.name} ${item.key}`.toLowerCase().includes(word)));
  }, [products, category, need, query]);

  // Items with a price first, so the top of the page can be bought from straight away.
  const pictured = shown.filter((item) => item.imageUrl).sort((a, b) => Number(!!b.price && !b.soldOut) - Number(!!a.price && !a.soldOut));
  const visible = pictured.slice(0, limit);
  const listed = shown.filter((item) => !item.imageUrl);

  const estimate = enquiry.lines.reduce((sum, line) => sum + (products.find((item) => item.slug === line.slug)?.price ?? 0) * line.quantity, 0);

  return (
    <div className="min-h-screen bg-white">
      <SEOHead
        title="Beauty & Personal Care Bangladesh: Skincare, Makeup, Hair, Men"
        description="Popular Korean and global skincare, sunscreen, makeup, hair and men's grooming products in Bangladesh, with prices in taka, sorted by what you need."
        canonical="/beauty"
        keywords="cosmetics bangladesh, korean skincare bd, sunscreen price in bangladesh, cosrx bd, beauty of joseon bangladesh, men grooming bd, কসমেটিকস, স্কিন কেয়ার"
        jsonLd={[
          { "@context": "https://schema.org", "@type": "CollectionPage", name: "Beauty and Personal Care", url: "https://trynext.shop/beauty", publisher: { "@type": "Organization", name: "Trynext Lifestyle", url: "https://trynext.shop" } },
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((faq) => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })) },
        ]}
      />
      <Navbar />
      <main className="pb-28">
        <PageIntro header stage="beauty" title={<>Beauty &amp; personal care</>} text={`${products.length} products people in Bangladesh keep asking for. Tell us what bothers you, and see what fits.`}><a href="#range" className="press-button press-button-main">Find my products <ArrowRight className="h-4 w-4" aria-hidden="true" /></a></PageIntro>
        <GeneralOnly><section onPointerMove={trackSurface} onPointerLeave={resetSurface} className="lit-surface photo-fan overflow-hidden pt-header" style={{ background: "linear-gradient(150deg, #FBE3E6 0%, #F9D9C8 48%, #F3C3A6 100%)" }}>
          <div className="mx-auto grid max-w-6xl items-center gap-6 px-5 pb-10 pt-8 md:grid-cols-2 md:pb-14 md:pt-12">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="relative z-10">
              <h1 className="font-display text-4xl font-black leading-[1.05] tracking-tight text-[#3A1420] sm:text-6xl">Beauty &amp; personal care</h1>
              <p className="mt-5 max-w-md text-base leading-7 text-[#5B2B36] sm:text-lg">{products.length} products people in Bangladesh keep asking for. Tell us what bothers you, and see what fits.</p>
              <a href="#range" className="storefront-motion-target mt-7 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#3A1420] px-6 py-3.5 font-black text-white">Find my products <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="mx-auto aspect-square w-full max-w-[20rem] md:max-w-[27rem]" aria-hidden="true">
              <div className="photo-fan-inner">{FAN.map((item, index) => <img key={item.slug} src={item.imageUrl} alt="" width={900} height={900} fetchPriority={index === 1 ? "high" : "auto"} className={`absolute aspect-square rounded-[1.75rem] bg-white p-2 shadow-2xl ${FAN_STYLE[index]}`} />)}</div>
            </motion.div>
          </div>
        </section></GeneralOnly>

        <section id="range" className="scroll-mt-20 bg-[#FFF9F6] px-4 pb-16 pt-10 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-display text-2xl font-black tracking-tight text-gray-900 sm:text-4xl">What do you want help with?</h2>
            <div className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4" role="group" aria-label="What you want help with">
              {BEAUTY_NEEDS.map((item) => (
                <button key={item.id} type="button" aria-pressed={need === item.id} onClick={() => setNeed(need === item.id ? null : item.id)} className={`min-h-16 rounded-2xl px-4 py-3 text-left text-sm font-bold leading-snug transition-colors sm:text-base ${need === item.id ? "bg-[#8E2F45] text-white" : "bg-white text-gray-800 ring-1 ring-[#F0D7D2] hover:ring-[#8E2F45]"}`}>{item.label}</button>
              ))}
            </div>

            <div className="sticky top-[4.25rem] z-20 -mx-4 mt-8 bg-[#FFF9F6]/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
              <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }} role="group" aria-label="Product type">
                <button type="button" aria-pressed={category === "all"} onClick={() => setCategory("all")} className={chip(category === "all")}>All</button>
                {BEAUTY_CATEGORIES.map((item) => <button key={item.id} type="button" aria-pressed={category === item.id} onClick={() => setCategory(item.id)} className={chip(category === item.id)}>{item.label}</button>)}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="relative w-full max-w-sm">
                <span className="sr-only">Search brand or ingredient</span>
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search brand or ingredient" className="h-12 w-full rounded-2xl border border-gray-200 bg-white pl-11 pr-4 text-sm font-medium focus:border-orange-500 focus:outline-none" />
              </label>
              <p className="text-sm font-semibold text-gray-600" aria-live="polite">{shown.length} {shown.length === 1 ? "product" : "products"}</p>
            </div>

            {shown.length === 0 ? (
              <div className="mt-10 rounded-3xl bg-white p-10 text-center">
                <p className="font-black text-gray-900">Nothing fits all of that.</p>
                <button type="button" onClick={() => { setCategory("all"); setNeed(null); setQuery(""); }} className="mt-4 min-h-11 rounded-2xl bg-gray-950 px-5 font-bold text-white">Show everything</button>
              </div>
            ) : (
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {visible.map((item) => {
                  const quantity = enquiry.quantityOf(item.slug);
                  return (
                    <li key={item.slug} ref={rise} className="bento-card flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-black/5">
                      <button type="button" onClick={() => setOpen(item)} className="flex flex-1 flex-col text-left" aria-label={`Details: ${item.brand} ${item.name}`}>
                        <span className="block w-full" style={{ background: BEAUTY_TONES[item.category] }}>
                          <ProductPicture item={item} className="bento-photo h-44 sm:h-52" />
                        </span>
                        <span className="flex flex-1 flex-col p-3.5 sm:p-4">
                          <span className="text-xs font-bold text-[#8E2F45]">{item.brand}</span>
                          <span className="mt-0.5 text-sm font-black leading-snug text-gray-900 sm:text-[0.95rem]">{item.name}</span>
                          <span className="mt-1 text-xs text-gray-500">{item.size}</span>
                          <span className="mt-auto pt-2 text-sm font-black text-gray-900"><Price item={item} /></span>
                        </span>
                      </button>
                      <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4"><Stepper soldOut={item.soldOut} quantity={quantity} name={item.name} onChange={(delta) => enquiry.change({ slug: item.slug, name: `${item.brand} ${item.name}` }, delta)} /></div>
                    </li>
                  );
                })}
              </ul>
            )}
            {pictured.length > limit && <button type="button" onClick={() => setLimit(limit + PAGE)} className="mx-auto mt-8 flex min-h-12 items-center gap-2 rounded-2xl bg-gray-950 px-7 font-black text-white hover:bg-gray-800">Show more ({pictured.length - limit} left)</button>}
            {listed.length > 0 && pictured.length <= limit && (
              <div className="mt-12 rounded-[2rem] bg-white p-5 ring-1 ring-black/5 sm:p-8">
                <h3 className="font-display text-xl font-black tracking-tight text-gray-900 sm:text-2xl">Also on request</h3>
                <p className="mt-1 text-sm text-gray-600">We send a photo of the real pack on WhatsApp before you decide.</p>
                <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">
                  {listed.map((item) => (
                    <li key={item.slug} className="flex items-center gap-3 border-t border-gray-100 py-2.5">
                      <button type="button" onClick={() => setOpen(item)} className="min-h-11 flex-1 text-left"><span className="block text-sm font-black leading-snug text-gray-900">{item.brand} {item.name}</span><span className="text-xs text-gray-500">{item.size} · <Price item={item} /></span></button>
                      <div className="w-28 shrink-0"><Stepper soldOut={item.soldOut} quantity={enquiry.quantityOf(item.slug)} name={item.name} onChange={(delta) => enquiry.change({ slug: item.slug, name: `${item.brand} ${item.name}` }, delta)} /></div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="mt-6 text-xs leading-5 text-gray-500">Pack photos: <a href="https://world.openbeautyfacts.org" target="_blank" rel="noopener noreferrer" className="underline">Open Beauty Facts</a> contributors, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA</a>, and the brands' own product pages, cropped and cleaned. Pack design, size and shade can differ from the photo. Prices are confirmed on WhatsApp before you pay. Brand names belong to their owners. Trynext is an independent shop and does not represent these brands.</p>
          </div>
        </section>

        <RevealSection className="px-4 py-14 sm:px-6 md:py-20">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1fr_1.15fr]">
            <div>
              <h2 className="font-display text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">Before you buy skincare</h2>
              <ul className="mt-6 space-y-4 text-gray-700">
                <li><strong className="text-gray-950">Ask to see the real pack.</strong> We can send a photo with the batch and expiry before you pay.</li>
                <li><strong className="text-gray-950">Start with three things.</strong> Cleanser, moisturiser, sunscreen. Everything else can wait.</li>
                <li><strong className="text-gray-950">Test first.</strong> Put a little behind your ear and wait a day.</li>
                <li><strong className="text-gray-950">Stay away from quick whitening.</strong> Several of those creams were banned here for mercury.</li>
              </ul>
              <Link href="/blog/fake-cosmetics-check-bangladesh" className="mt-7 inline-flex min-h-11 items-center gap-1.5 font-bold text-orange-700 hover:text-orange-800">How to spot fake cosmetics <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
            <div className="divide-y divide-gray-200 border-y border-gray-200">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold text-gray-900 [&::-webkit-details-marker]:hidden">{faq.q}<Plus className="h-5 w-5 shrink-0 text-orange-600 transition-transform group-open:rotate-45" aria-hidden="true" /></summary>
                  <p className="pb-5 leading-7 text-gray-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
          <Link href="/hampers" className="storefront-motion-target mx-auto mt-14 flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-[#3A1420] p-7 text-white sm:p-10">
            <span className="font-display text-2xl font-black sm:text-3xl">Turn it into a gift, with flowers and chocolate</span>
            <span className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-white px-5 font-black text-[#3A1420]">See gift hampers <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
          </Link>
        </RevealSection>
      </main>
      <Footer />
      <EnquiryBar count={enquiry.count} onClear={enquiry.clear} total={estimate} noun={["product", "products"]} message={enquiryMessage("Hi Trynext, I would like to buy these. Please confirm price and stock:", enquiry.lines, [estimate ? `Website total: about ${formatPrice(estimate)}` : "", "Please send a photo with the batch and expiry date."])} />
      <AnimatePresence>
        {open && <Details item={open} quantity={enquiry.quantityOf(open.slug)} onChange={(delta) => enquiry.change({ slug: open.slug, name: `${open.brand} ${open.name}` }, delta)} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </div>
  );
}

function ProductPicture({ item, className }: { item: BeautyProduct; className: string }) {
  if (item.imageUrl) return <img src={item.imageUrl} alt={`${item.brand} ${item.name}`} width={900} height={900} loading="lazy" className={`w-full object-contain p-2 mix-blend-multiply ${className}`} />;
  return <span className={`grid w-full place-items-center px-5 text-center font-display text-2xl font-black text-gray-900/70 ${className}`}>{item.brand}</span>;
}

function Price({ item }: { item: BeautyProduct }) {
  if (item.soldOut) return <span className="text-gray-500">Out of stock</span>;
  if (!item.price) return <>Price on request</>;
  return <>{formatPrice(item.price)}{item.oldPrice ? <s className="ml-1.5 text-xs font-semibold text-gray-400">{formatPrice(item.oldPrice)}</s> : null}</>;
}

function Stepper({ quantity, name, onChange, soldOut }: { quantity: number; name: string; onChange: (delta: number) => void; soldOut?: boolean }) {
  if (soldOut && quantity === 0) return <button type="button" disabled className="min-h-11 w-full rounded-2xl bg-gray-100 text-sm font-bold text-gray-500">Out of stock</button>;
  if (quantity === 0) return <button type="button" onClick={() => onChange(1)} aria-label={`Add ${name} to my price list`} className="min-h-11 w-full rounded-2xl bg-orange-50 text-sm font-black text-orange-800 hover:bg-orange-100">Add to list</button>;
  return (
    <div className="flex min-h-11 items-center justify-between rounded-2xl bg-orange-600 text-white">
      <button type="button" aria-label={`One less ${name}`} onClick={() => onChange(-1)} className="grid h-11 w-11 place-items-center"><Minus className="h-4 w-4" /></button>
      <span className="font-black tabular-nums">{quantity}</span>
      <button type="button" aria-label={`One more ${name}`} onClick={() => onChange(1)} className="grid h-11 w-11 place-items-center"><Plus className="h-4 w-4" /></button>
    </div>
  );
}

function Details({ item, quantity, onChange, onClose }: { item: BeautyProduct; quantity: number; onChange: (delta: number) => void; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") return onClose();
      if (event.key !== "Tab" || !panelRef.current) return;
      const stops = panelRef.current.querySelectorAll<HTMLElement>("button, a[href]");
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; before?.focus(); };
  }, [onClose]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 sm:items-center sm:p-6" onClick={onClose}>
      <motion.div ref={panelRef} data-covers-floating role="dialog" aria-modal="true" aria-labelledby="beauty-details-title" onClick={(event) => event.stopPropagation()}
        initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative grid max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-t-[2rem] bg-white sm:grid-cols-[0.85fr_1fr] sm:rounded-[2rem]">
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white shadow"><X className="h-5 w-5" /></button>
        <div style={{ background: BEAUTY_TONES[item.category] }}><div className="grid h-full place-items-center sm:sticky sm:top-0 sm:max-h-[90dvh]" style={{ background: BEAUTY_TONES[item.category] }}><ProductPicture item={item} className="h-56 max-h-[85dvh] sm:h-80" /></div></div>
        <div className="p-6 sm:p-8">
          <p className="text-sm font-bold text-[#8E2F45]">{item.brand}</p>
          <h2 id="beauty-details-title" className="mt-1 pr-8 text-2xl font-black leading-tight text-gray-950">{item.name}</h2>
          <p className="mt-4 leading-7 text-gray-700">{item.about}</p>
          <dl className="mt-5 space-y-3 text-sm">
            <div><dt className="font-bold text-gray-500">Size</dt><dd className="font-semibold text-gray-900">{item.size}</dd></div>
            <div><dt className="font-bold text-gray-500">Known for</dt><dd className="font-semibold text-gray-900">{item.key}</dd></div>
            <div><dt className="font-bold text-gray-500">How to use</dt><dd className="font-semibold leading-6 text-gray-900">{item.use}</dd></div>
          </dl>
          {item.care && <p className="mt-4 rounded-2xl bg-amber-50 p-3.5 text-sm leading-6 text-amber-900">{item.care}</p>}
          <p className="mt-5 text-xl font-black text-gray-950"><Price item={item} /></p>
          <div className="mt-3"><Stepper soldOut={item.soldOut} quantity={quantity} name={item.name} onChange={onChange} /></div>
          {BEAUTY_PRODUCTS.some((product) => product.slug === item.slug) && <Link href={`/beauty/${item.slug}`} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-orange-700">Open full page <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
        </div>
      </motion.div>
    </motion.div>
  );
}
