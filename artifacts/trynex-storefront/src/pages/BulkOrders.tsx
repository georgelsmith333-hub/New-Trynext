import { GeneralOnly, PageIntro } from "@/themes/PageIntro";
import { waNumber } from "@/lib/whatsapp";
import { useMemo, useState, type CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, Check, MessageCircle, Minus, Plus } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { RevealSection } from "@/components/RevealSection";
import { FACTS } from "@/content/businessFacts";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import {
  BULK_OCCASIONS, BULK_PRODUCTS, BULK_FROM, MAX_PIECES, SLIDER_PIECES, buildBulkMessage, bulkDiscount, bulkTotal, clampPieces, lowestPrice, occasionFromQuery, scheduleAdvice,
  type BulkOccasionId, type BulkProductId,
} from "@/lib/bulkOrder";
import { resetSurface, trackSurface } from "@/lib/surfaceMotion";
import { formatPrice, getApiUrl } from "@/lib/utils";

const PHOTO = "/assets/products/optimized/";

const FAQS = [
  { q: "What is the minimum quantity?", a: `${FACTS.minimum} One piece also works as a sample before a large order.` },
  { q: "How is the bulk price decided?", a: "You get 15% off from 20 pieces. From 100 pieces the discount starts at 15% and can reach 25%, depending on the garment, print and date. We confirm the final price on WhatsApp before you pay anything." },
  { q: "Can every piece have its own name or number?", a: "Yes. Send one list with the size and print name for each person. We print exactly what is on the list." },
  { q: "How long does it take?", a: FACTS.corporateTime },
  { q: "How do we pay?", a: "New corporate clients pay a 30% advance, and other custom orders are confirmed with 25%. The balance is due on delivery. Companies get a tax invoice." },
  { q: "Which printing method do you use?", a: FACTS.printAnswer },
];

const FAN: Array<{ src: string; style: CSSProperties }> = [
  { src: "longsleeve_waffle.webp", style: { left: "0%", top: "20%", width: "46%", "--r": "-11deg", "--z": "0px" } as CSSProperties },
  { src: "hoodie_explore.webp", style: { left: "52%", top: "30%", width: "44%", "--r": "9deg", "--z": "20px" } as CSSProperties },
  { src: "tshirt_leaf.webp", style: { left: "24%", top: "0%", width: "50%", "--r": "-2deg", "--z": "60px" } as CSSProperties },
  { src: "cap_travel.webp", style: { left: "34%", top: "60%", width: "34%", "--r": "5deg", "--z": "90px" } as CSSProperties },
];

const choice = (active: boolean) =>
  `rounded-2xl border-2 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${active ? "border-orange-600 bg-orange-50" : "border-gray-200 bg-white hover:border-orange-300"}`;

export default function BulkOrders() {
  const settings = useSiteSettings();
  const whatsapp = waNumber(settings.whatsappNumber, settings.phone);
  const [occasion, setOccasion] = useState<BulkOccasionId>(() => occasionFromQuery(window.location.search));
  const [productId, setProductId] = useState<BulkProductId>(() => BULK_OCCASIONS.find((item) => item.id === occasion)!.startWith);
  const [pieces, setPieces] = useState(30);
  const [names, setNames] = useState<boolean>(() => BULK_OCCASIONS.find((item) => item.id === occasion)!.names);
  const [date, setDate] = useState("");

  const product = BULK_PRODUCTS.find((item) => item.id === productId)!;
  const { data: unitPrice } = useQuery({
    queryKey: ["bulk-order-price", product.category],
    queryFn: async () => {
      const response = await fetch(getApiUrl(`/api/products?category=${product.category}&limit=100&includeTotal=false`));
      if (!response.ok) throw new Error("Could not load prices");
      return lowestPrice((await response.json()).products ?? []);
    },
    staleTime: 5 * 60_000,
  });

  const discount = bulkDiscount(pieces);
  const advice = useMemo(() => scheduleAdvice(date), [date]);
  const today = useMemo(() => new Date(Date.now() + 6 * 3_600_000).toISOString().slice(0, 10), []);
  const message = buildBulkMessage({ occasion, productId, pieces, names, date });
  const sendHref = whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}` : "/contact";
  const setSafePieces = (value: number) => setPieces(clampPieces(value));

  return (
    <div className="min-h-screen bg-white">
      <SEOHead
        title="Bulk T-Shirt Orders: Reunion, Corporate & Events"
        description="Plan a bulk order of custom T-shirts, long sleeves, hoodies, caps or mugs for a reunion, school, office, factory or event in Bangladesh. No minimum order, delivery to all 64 districts."
        canonical="/bulk-orders"
        keywords="bulk tshirt order bangladesh, reunion tshirt, corporate tshirt bd, factory tshirt supplier, school tshirt printing, event tshirt dhaka, বাল্ক টি-শার্ট অর্ডার"
        jsonLd={[
          { "@context": "https://schema.org", "@type": "Service", name: "Bulk custom clothing and gift orders", serviceType: "Custom printing", provider: { "@type": "Organization", name: "Trynext Lifestyle", url: "https://trynext.shop" }, areaServed: { "@type": "Country", name: "Bangladesh" }, url: "https://trynext.shop/bulk-orders" },
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((faq) => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })) },
        ]}
      />
      <Navbar />
      <main>
        <PageIntro header stage="team" title="Dress the whole group." text="Reunions, schools, offices, factories, teams and families. 15% off from 20 pieces, up to 25% from 100."><a href="#planner" className="press-button press-button-main">Plan your order <ArrowRight className="h-4 w-4" aria-hidden="true" /></a></PageIntro>
        <GeneralOnly><section
          onPointerMove={trackSurface}
          onPointerLeave={resetSurface}
          className="lit-surface photo-fan overflow-hidden pt-header text-white"
          style={{ background: "linear-gradient(155deg, #170D07 0%, #35180A 52%, #9A3D03 100%)" }}
        >
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-14 pt-8 md:grid-cols-[1.05fr_1fr] md:pb-20 md:pt-14">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="relative z-10">
              <h1 className="font-display text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">Dress the whole group.</h1>
              <p className="mt-5 max-w-md text-base leading-7 text-orange-50/90 sm:text-lg">
                Reunions, schools, offices, factories, teams and families. 15% off from 20 pieces, up to 25% from 100. A name on each one if you like.
              </p>
              <a href="#planner" className="storefront-motion-target mt-7 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-white px-6 py-3.5 font-black text-orange-700">
                Plan your order <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="mx-auto aspect-square w-full max-w-[21rem] md:max-w-[29rem]" aria-hidden="true">
              <div className="photo-fan-inner">
                {FAN.map((card) => (
                  <div key={card.src} className="photo-fan-card" style={card.style}>
                    <img src={PHOTO + card.src} alt="" width={480} height={480} decoding="async" className="aspect-square w-full object-cover" />
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section></GeneralOnly>

        <section id="planner" className="scroll-mt-24 px-4 py-14 sm:px-6 md:py-20">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-10">
              <fieldset>
                <legend className="text-xl font-black text-gray-900 sm:text-2xl">Who is it for?</legend>
                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {BULK_OCCASIONS.map((item) => (
                    <button key={item.id} type="button" aria-pressed={occasion === item.id} onClick={() => { setOccasion(item.id); setProductId(item.startWith); setNames(item.names); }} className={`${choice(occasion === item.id)} p-4`}>
                      <span className="block font-black text-gray-900">{item.label}</span>
                      <span className="mt-1 block text-xs leading-5 text-gray-600">{item.hint}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-xl font-black text-gray-900 sm:text-2xl">What do you need?</legend>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                  {BULK_PRODUCTS.map((item) => (
                    <button key={item.id} type="button" aria-pressed={productId === item.id} onClick={() => setProductId(item.id)} className={`${choice(productId === item.id)} overflow-hidden`}>
                      <img src={PHOTO + item.photo} alt="" width={240} height={240} loading="lazy" decoding="async" className="aspect-square w-full object-cover mix-blend-multiply" />
                      <span className="block px-3 pb-3 text-sm font-black text-gray-900">{item.label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="bulk-pieces" className="text-xl font-black text-gray-900 sm:text-2xl">How many pieces?</label>
                <div className="mt-4 flex items-center gap-3">
                  <button type="button" aria-label="One less" onClick={() => setSafePieces(pieces - 1)} className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gray-100 text-gray-900 hover:bg-gray-200"><Minus className="h-4 w-4" /></button>
                  <input id="bulk-pieces" type="number" inputMode="numeric" min={1} max={MAX_PIECES} value={pieces} onChange={(event) => setSafePieces(Number(event.target.value))} className="h-12 w-24 rounded-2xl border-2 border-gray-200 text-center text-lg font-black text-gray-900 focus:border-orange-500 focus:outline-none" />
                  <button type="button" aria-label="One more" onClick={() => setSafePieces(pieces + 1)} className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gray-100 text-gray-900 hover:bg-gray-200"><Plus className="h-4 w-4" /></button>
                </div>
                <input type="range" aria-label="Number of pieces" min={1} max={SLIDER_PIECES} value={Math.min(pieces, SLIDER_PIECES)} onChange={(event) => setSafePieces(Number(event.target.value))} className="mt-5 h-6 w-full accent-orange-600" />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="bulk-date" className="font-black text-gray-900">When do you need it?</label>
                  <input id="bulk-date" type="date" min={today} value={date} onChange={(event) => setDate(event.target.value)} className="mt-3 h-12 w-full rounded-2xl border-2 border-gray-200 bg-white px-4 font-semibold text-gray-900 focus:border-orange-500 focus:outline-none" />
                </div>
                <label className="flex cursor-pointer items-center gap-3 self-end rounded-2xl border-2 border-gray-200 p-3.5 font-bold text-gray-900">
                  <input type="checkbox" checked={names} onChange={(event) => setNames(event.target.checked)} className="h-5 w-5 accent-orange-600" />
                  A different name on each piece
                </label>
              </div>
            </div>

            <aside className="h-fit rounded-[2rem] bg-gray-950 p-6 text-white lg:sticky lg:top-28" aria-live="polite">
              <p className="font-display text-5xl font-black tabular-nums">{pieces}</p>
              <p className="mt-1 text-lg font-bold">{product.plural}</p>
              <dl className="mt-6 space-y-4 text-sm">
                <div>
                  <dt className="text-gray-400">Today's single-piece price</dt>
                  <dd className="mt-0.5 font-bold">{unitPrice ? `from ${formatPrice(unitPrice)} each` : "Shown on the product page"}</dd>
                </div>
                {unitPrice ? (
                  <div>
                    <dt className="text-gray-400">{discount.percent ? `Estimate with ${discount.percent}% off` : "Estimate"}</dt>
                    <dd className="mt-0.5 text-2xl font-black">from {formatPrice(bulkTotal(unitPrice, pieces))} {discount.percent > 0 && <s className="ml-1 text-sm font-semibold text-gray-400">{formatPrice(unitPrice * pieces)}</s>}</dd>
                    <dd className="mt-1 text-xs leading-5 text-orange-200">{discount.upTo > discount.percent ? `100 or more pieces: up to ${discount.upTo}% off can be agreed.` : discount.percent ? "100 or more pieces: up to 25% off can be agreed." : `Add ${BULK_FROM - pieces} more for 15% off.`}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-gray-400">Your date</dt>
                  <dd className={`mt-0.5 font-bold ${advice.tone === "ok" ? "text-green-300" : advice.tone === "tight" ? "text-amber-300" : "text-white"}`}>{advice.text}</dd>
                </div>
              </dl>
              <a href={sendHref} {...(whatsapp ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="storefront-motion-target mt-7 flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-orange-600 px-5 text-center font-black text-white hover:bg-orange-500">
                <MessageCircle className="h-5 w-5" aria-hidden="true" /> Confirm my group price
              </a>
              <p className="mt-3 text-xs leading-5 text-gray-400">Opens a ready message. We apply the discount when we confirm. You pay nothing now.</p>
            </aside>
          </div>
        </section>

        <RevealSection className="bg-orange-50/70 px-4 py-14 sm:px-6 md:py-20">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1fr_1.2fr]">
            <div>
              <h2 className="font-display text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">What happens next</h2>
              <ol className="mt-6 space-y-5">
                {["We reply with a group price and tell you honestly if the date works.", "You approve the artwork and pay the advance.", "We print, check every size against your list, and deliver."].map((step, index) => (
                  <li key={step} className="flex gap-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange-600 font-black text-white">{index + 1}</span>
                    <span className="pt-1 leading-7 text-gray-700">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-[2rem] bg-white p-6 sm:p-8">
              <h3 className="text-xl font-black text-gray-900">Have these ready</h3>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {["Your logo, sketch or idea", "Garment colour", "Quantity of each size", "Names, if you want them", "Delivery address", "Billing name, for an invoice"].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-gray-700"><Check className="mt-1 h-4 w-4 shrink-0 text-green-600" aria-hidden="true" />{item}</li>
                ))}
              </ul>
              <Link href="/blog/how-to-collect-tshirt-sizes-group-order" className="mt-7 inline-flex min-h-11 items-center gap-1.5 font-bold text-orange-700 hover:text-orange-800">How to collect sizes without mistakes <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
          </div>
        </RevealSection>

        <RevealSection className="px-4 py-14 sm:px-6 md:py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-display text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">Questions organisers ask</h2>
            <div className="mt-7 divide-y divide-gray-200 border-y border-gray-200">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold text-gray-900 [&::-webkit-details-marker]:hidden">
                    {faq.q}<Plus className="h-5 w-5 shrink-0 text-orange-600 transition-transform group-open:rotate-45" aria-hidden="true" />
                  </summary>
                  <p className="pb-5 leading-7 text-gray-600">{faq.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-8 text-gray-600">
              Planning for the first time? Read the <Link href="/blog/reunion-tshirt-guide-school-college-bangladesh" className="font-bold text-orange-700 underline underline-offset-4">reunion guide</Link>, the <Link href="/blog/factory-industrial-worker-tshirts-bulk-order" className="font-bold text-orange-700 underline underline-offset-4">factory guide</Link> or the <Link href="/blog/reunion-tshirt-bangla-guide" className="font-bold text-orange-700 underline underline-offset-4">বাংলা গাইড</Link>.
            </p>
          </div>
        </RevealSection>
      </main>
      <Footer />
    </div>
  );
}
