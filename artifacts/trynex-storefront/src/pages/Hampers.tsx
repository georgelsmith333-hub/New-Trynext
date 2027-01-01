import { GeneralOnly, PageIntro } from "@/themes/PageIntro";
import { resolveImageUrl } from "@/lib/utils";
import { useCallback, useEffect, useState } from "react";
import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HamperIdeas } from "@/components/HamperIdeas";
import { SEOHead } from "@/components/SEOHead";
import { formatPrice, getApiUrl } from "@/lib/utils";
import { Gift, ArrowRight, Package, Heart, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

interface HamperLite {
  id: number;
  slug: string;
  name: string;
  nameBn?: string;
  description?: string;
  imageUrl?: string;
  basePrice: number;
  discountPrice?: number;
  occasion?: string;
  category?: string;
  items: Array<{ name: string; quantity: number; imageUrl?: string }>;
  featured?: boolean;
}

export default function Hampers() {
  const [hampers, setHampers] = useState<HamperLite[]>([]);
  const [requestState, setRequestState] = useState<"loading" | "ready" | "error">("loading");

  const loadHampers = useCallback(async () => {
    setRequestState("loading");
    try {
      const response = await fetch(getApiUrl("/api/hampers"));
      if (!response.ok) throw new Error(`Unable to load hampers (${response.status})`);
      const data = await response.json() as { hampers?: HamperLite[] };
      setHampers(Array.isArray(data.hampers) ? data.hampers : []);
      setRequestState("ready");
    } catch {
      setHampers([]);
      setRequestState("error");
    }
  }, []);

  useEffect(() => {
    void loadHampers();
  }, [loadHampers]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SEOHead
        title="Gift Hampers Bangladesh: Flowers, Chocolate, Balloons | উপহার হ্যাম্পার"
        description="Mixed gift hampers in Bangladesh with flowers, chocolate bouquets, balloons, cakes and custom mugs or T-shirts. For birthdays, love, Eid, family and new jobs."
        canonical="/hampers"
        keywords="chocolate bouquet bangladesh, flower and balloon gift dhaka, gift hampers bangladesh, gift box, corporate gift, birthday gift, anniversary gift, উপহার হ্যাম্পার, customized gift Bangladesh, gift hamper Dhaka"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://trynext.shop/" },
              { "@type": "ListItem", "position": 2, "name": "Gift Hampers", "item": "https://trynext.shop/hampers" },
            ],
          },
          ...(hampers.length > 0 ? [{
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "Trynext Gift Hampers",
            "itemListElement": hampers.slice(0, 20).map((h, i) => ({
              "@type": "ListItem",
              "position": i + 1,
              "url": `https://trynext.shop/hampers/${h.slug}`,
              "name": h.name,
            })),
          }] : []),
        ]}
      />
      <Navbar />

      <main className="flex-1 pt-header pb-24">
        <PageIntro stage="gifts" title={<>Gift hampers <span lang="bn" className="mt-2 block text-[0.5em] text-[#ffb070]">উপহার হ্যাম্পার</span></>} text="Tell us who it is for. We mix flowers, sweets and one thing made only for them."><a href="#ideas" className="press-button press-button-main">Choose a hamper <ArrowRight className="h-4 w-4" /></a></PageIntro>
        {/* Hero */}
        <div className="container-wide mx-auto px-4 sm:px-6 lg:px-8">
          <GeneralOnly><motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative mb-6 mt-4 grid items-center gap-4 overflow-hidden rounded-[2rem] p-6 text-white sm:p-10 md:grid-cols-2" style={{ background: 'linear-gradient(145deg, #4A0E1C 0%, #8E1B2D 55%, #C2415A 100%)' }}>
            <div className="relative z-10">
              <h1 className="font-display text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">Gift hampers <span lang="bn" className="mt-2 block text-2xl text-rose-200 sm:text-4xl">উপহার হ্যাম্পার</span></h1>
              <p className="mt-4 max-w-md leading-7 text-rose-50">Tell us who it is for. We mix flowers, sweets and one thing made only for them.</p>
              <a href="#ideas" className="storefront-motion-target mt-6 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-white px-6 font-black text-[#8E1B2D]">Choose a hamper <ArrowRight className="h-4 w-4" /></a>
            </div>
            <div className="overflow-hidden rounded-3xl"><img src="/images/hampers/first-anniversary.webp" alt="" width={1000} height={753} fetchPriority="high" className="block w-full" /></div>
          </motion.div></GeneralOnly>

          <div className="mb-20"><HamperIdeas /></div>

          {/* Build Your Own CTA */}
          <Link href="/hampers/build">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="block mb-12 rounded-3xl p-6 sm:p-8 cursor-pointer group"
              style={{
                background: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
                border: '2px dashed rgba(232,93,4,0.35)',
              }}
            >
              <div className="flex items-center gap-4 sm:gap-6">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ background: 'linear-gradient(135deg, #E85D04, #FB8500)', boxShadow: '0 6px 20px rgba(232,93,4,0.3)' }}>
                  <Package className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-widest text-orange-600 mb-1">Build Your Own</p>
                  <h3 className="text-xl sm:text-2xl font-black font-display text-gray-900">Pick your perfect gift bundle</h3>
                  <p className="text-sm text-gray-500 mt-0.5">Choose any 3+ products, add a gift message, we'll wrap it.</p>
                </div>
                <ArrowRight className="w-5 h-5 text-orange-500 shrink-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
          </Link>

          <h2 className="mb-6 font-display text-2xl font-black tracking-tight text-gray-900 sm:text-4xl">Ready to order now</h2>
          {/* Hamper grid */}
          {requestState === "loading" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="rounded-3xl bg-gray-50 animate-pulse h-80" />
              ))}
            </div>
          ) : requestState === "error" ? (
            <section
              data-testid="hampers-unavailable"
              role="alert"
              className="text-center py-16 px-6 rounded-3xl bg-amber-50 border border-dashed border-amber-200"
            >
              <Gift className="w-12 h-12 text-amber-500 mx-auto mb-3" />
              <h2 className="text-xl font-black text-gray-900 mb-2">Gift hampers are temporarily unavailable</h2>
              <p className="text-sm text-gray-600 max-w-md mx-auto mb-5">
                Please try again in a moment. You can still build a personal gift bundle now.
              </p>
              <button
                type="button"
                data-testid="button-retry-hampers"
                onClick={() => void loadHampers()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-white text-sm transition-transform active:scale-[0.98]"
                style={{ background: 'linear-gradient(135deg, #E85D04, #FB8500)', boxShadow: '0 4px 16px rgba(232,93,4,0.22)' }}
              >
                <RefreshCw className="w-4 h-4" />
                Try again
              </button>
            </section>
          ) : hampers.length === 0 ? (
            <div className="text-center py-16 rounded-3xl bg-gray-50 border border-dashed border-gray-200">
              <Gift className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-400 font-semibold">No curated hampers yet — try Build Your Own above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {hampers.map((h, idx) => {
                const price = h.discountPrice ?? h.basePrice;
                const hasDiscount = !!h.discountPrice && h.discountPrice < h.basePrice;
                return (
                  <motion.div
                    key={h.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Link href={`/hampers/${h.slug}`}>
                      <div className="group cursor-pointer rounded-3xl overflow-hidden bg-white hover:shadow-xl transition-all duration-300"
                        style={{ border: '1px solid #e5e7eb' }}
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-gray-50" style={{ aspectRatio: '4/3' }}>
                          {h.imageUrl ? (
                            <img src={resolveImageUrl(h.imageUrl)} alt={`${h.name} gift hamper`}
                              width={600} height={450}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              onError={e => { const el = e.currentTarget; el.style.display = "none"; const p = el.parentElement; if (p) { p.style.display = "flex"; p.style.alignItems = "center"; p.style.justifyContent = "center"; } }} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Gift className="w-16 h-16 text-orange-300" />
                            </div>
                          )}
                          {h.featured && (
                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-white"
                              style={{ background: 'linear-gradient(135deg, #E85D04, #FB8500)' }}>
                              ⭐ Featured
                            </span>
                          )}
                          {h.occasion && (
                            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/95 text-gray-700">
                              {h.occasion}
                            </span>
                          )}
                        </div>
                        <div className="p-5">
                          <h3 className="font-black text-lg text-gray-900 leading-tight mb-1">{h.name}</h3>
                          {h.nameBn && <p className="text-xs text-gray-400 mb-2">{h.nameBn}</p>}
                          {h.description && !/^https?:\/\//.test(h.description) && (
                            <p className="text-sm text-gray-500 line-clamp-2 mb-3">{h.description}</p>
                          )}
                          <p className="text-xs font-semibold text-gray-400 mb-3">
                            {h.items.length} item{h.items.length === 1 ? '' : 's'} included
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-baseline gap-2">
                              <span className="font-black text-2xl text-orange-600">{formatPrice(price)}</span>
                              {hasDiscount && (
                                <span className="text-sm text-gray-400 line-through">{formatPrice(h.basePrice)}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-xs font-bold text-orange-500 group-hover:translate-x-1 transition-transform">
                              View <ArrowRight className="w-3.5 h-3.5" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Trust strip */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: Gift, label: 'Free Gift Wrap', sub: 'Premium packaging included' },
              { icon: Heart, label: 'Personal Message', sub: 'Up to 200 characters' },
              { icon: Package, label: 'Nationwide Delivery', sub: 'All 64 districts' },
            ].map((f) => (
              <div key={f.label} className="flex items-center gap-3 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white shrink-0">
                  <f.icon className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="font-black text-sm text-gray-900">{f.label}</p>
                  <p className="text-xs text-gray-500">{f.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
