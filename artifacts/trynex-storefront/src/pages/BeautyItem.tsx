import { waNumber } from "@/lib/whatsapp";
import { Link, useParams } from "wouter";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { beautyItemMeta } from "@/content/beautyItemMeta";
import { BEAUTY_CATEGORIES, BEAUTY_TONES } from "@/data/beautyProducts";
import { useCatalog } from "@/lib/catalogExtras";
import { formatPrice } from "@/lib/utils";

export default function BeautyItem() {
  const { slug } = useParams<{ slug: string }>();
  const { beauty } = useCatalog();
  const settings = useSiteSettings();
  const item = beauty.find((product) => product.slug === slug);
  const number = waNumber(settings.whatsappNumber, settings.phone);

  if (!item) {
    return <div className="min-h-screen bg-white"><SEOHead title="Product not available" description="This product is not available now." noindex /><Navbar /><main className="mx-auto max-w-2xl px-5 pb-24 pt-32 text-center"><h1 className="text-3xl font-black">This product is not available now</h1><Link href="/beauty" className="mt-6 inline-flex min-h-12 items-center rounded-2xl bg-gray-950 px-6 font-bold text-white">See all beauty products</Link></main><Footer /></div>;
  }

  const meta = beautyItemMeta(item);
  const group = BEAUTY_CATEGORIES.find((entry) => entry.id === item.category)!;
  const related = beauty.filter((other) => other.category === item.category && other.slug !== item.slug && other.imageUrl).slice(0, 4);
  const message = `Hi Trynext, I would like to buy: ${item.brand} ${item.name} (${item.size}). Please confirm the price and stock, and send a photo with the batch and expiry date.`;

  return (
    <div className="min-h-screen bg-white">
      <SEOHead title={meta.title} description={meta.description} canonical={`/beauty/${item.slug}`} keywords={meta.keywords}
        jsonLd={[{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ["Beauty", "/beauty"], [`${item.brand} ${item.name}`, `/beauty/${item.slug}`]].map(([name, path], index) => ({ "@type": "ListItem", position: index + 1, name, item: `https://trynext.shop${path}` })) }]} />
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6">
        <Link href="/beauty" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-gray-600 hover:text-orange-700"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Beauty and personal care</Link>
        <div className="mt-3 grid gap-8 md:grid-cols-2 md:gap-12">
          <div className="depth-card grid min-h-[20rem] place-items-center overflow-hidden rounded-[2rem]" style={{ background: BEAUTY_TONES[item.category] }}>
            {item.imageUrl ? <img src={item.imageUrl} alt={`${item.brand} ${item.name}`} width={900} height={900} fetchPriority="high" className="h-full max-h-[34rem] w-full object-contain p-3 mix-blend-multiply" /> : <p className="px-8 text-center font-display text-4xl font-black text-gray-900/70">{item.brand}<span className="mt-3 block font-sans text-sm font-semibold text-gray-700">Ask us for a photo of the real pack</span></p>}
          </div>
          <div>
            <p className="font-bold text-[#8E2F45]">{item.brand}</p>
            <h1 className="mt-1 font-display text-3xl font-black leading-tight tracking-tight text-gray-950 sm:text-4xl">{item.name}</h1>
            <p className="mt-4 text-2xl font-black text-gray-950">{item.soldOut ? "Out of stock" : item.price ? formatPrice(item.price) : "Price on request"}{!item.soldOut && item.oldPrice ? <s className="ml-2 text-base font-semibold text-gray-400">{formatPrice(item.oldPrice)}</s> : null}</p>
            <p className="mt-1 text-sm text-gray-600">Prices follow the market. We confirm price and stock on WhatsApp before you pay.</p>
            <a href={number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : "/contact"} {...(number ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="storefront-motion-target mt-5 inline-flex min-h-14 w-full items-center justify-center rounded-2xl bg-orange-600 px-6 font-black text-white hover:bg-orange-500 sm:w-auto">{item.soldOut ? "Ask when it is back" : "Order on WhatsApp"}</a>
            <p className="mt-7 text-lg leading-8 text-gray-700">{item.about}</p>
            <dl className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
              {[["Size", item.size], ["Known for", item.key], ["How to use", item.use], ["Type", group.label]].map(([label, value]) => <div key={label} className="grid gap-1 py-3.5 sm:grid-cols-[8rem_1fr]"><dt className="text-sm font-bold text-gray-500">{label}</dt><dd className="font-semibold leading-7 text-gray-900">{value}</dd></div>)}
            </dl>
            {item.care && <p className="mt-5 rounded-2xl bg-amber-50 p-4 leading-7 text-amber-900">{item.care}</p>}
            <p className="mt-5 text-sm leading-6 text-gray-500">{item.photoSource && item.imageUrl?.startsWith("/images/beauty/") ? <>Photo: {item.photoSource.startsWith("https://") ? <a href={item.photoSource} target="_blank" rel="noopener noreferrer nofollow" className="underline">{item.brand}</a> : <><a href={`https://world.openbeautyfacts.org/product/${item.photoSource}`} target="_blank" rel="noopener noreferrer" className="underline">Open Beauty Facts</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA</a></>}, cropped and cleaned. The pack you receive can look different. </> : null}{item.brand} belongs to its owner. Trynext is an independent shop. <Link href="/blog/fake-cosmetics-check-bangladesh" className="font-bold text-orange-700 underline underline-offset-4">How to check that a product is genuine</Link></p>
          </div>
        </div>
        <section className="mt-16">
          <h2 className="font-display text-2xl font-black tracking-tight sm:text-3xl">More in {group.label.toLowerCase()}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {related.map((other) => <li key={other.slug}><Link href={`/beauty/${other.slug}`} className="bento-card block h-full rounded-3xl bg-[#FFF9F6] p-4 ring-1 ring-black/5"><img src={other.imageUrl} alt="" width={900} height={900} loading="lazy" decoding="async" className="bento-photo h-36 w-full object-contain mix-blend-multiply" /><span className="mt-3 block text-xs font-bold text-[#8E2F45]">{other.brand}</span><span className="block text-sm font-black leading-snug text-gray-900">{other.name}</span></Link></li>)}
          </ul>
          <Link href="/beauty" className="mt-7 inline-flex min-h-11 items-center gap-1.5 font-bold text-orange-700">See all products <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
