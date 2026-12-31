import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useListProducts, type Product } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/skeleton";

const TABS = [
  { label: "Best picks", category: "", href: "/products" },
  { label: "T-shirts", category: "t-shirts", href: "/products?category=t-shirts" },
  { label: "Hoodies", category: "hoodies", href: "/products?category=hoodies" },
  { label: "Long sleeves", category: "long-sleeve-shirts", href: "/products?category=long-sleeve-shirts" },
  { label: "Mugs", category: "mugs", href: "/products?category=mugs" },
  { label: "Caps", category: "caps", href: "/products?category=caps" },
];
const SHOWN = 8;

/** Eight products at a time, switched by category without leaving the page. */
export function ProductShowcase({ title, featured, loading, error, offers }: { title?: string; featured: Product[]; loading: boolean; error: ReactNode; offers: ReactNode }) {
  const [tab, setTab] = useState(TABS[0]);
  const byCategory = useListProducts({ category: tab.category, limit: SHOWN, includeTotal: false }, { query: { enabled: tab.category !== "", staleTime: 60_000 } as never });
  const busy = tab.category ? byCategory.isLoading : loading;
  const products = (tab.category ? byCategory.data?.products ?? [] : featured).slice(0, SHOWN);

  return (
    <section className="bg-white px-4 py-16 md:py-24" data-testid="section-special-offers" aria-labelledby="showcase-heading">
      <div className="container-wide mx-auto md:px-8 lg:px-16">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h2 id="showcase-heading" className="max-w-2xl font-display text-3xl font-black leading-[1.05] tracking-tight text-gray-950 sm:text-5xl">{title || "Designed here. Printed when you order."}</h2>
          {offers}
        </div>
        <div className="-mx-4 mt-7 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0" role="group" aria-label="Product type" style={{ scrollbarWidth: "none" }}>
          {TABS.map((item) => (
            <button key={item.label} type="button" aria-pressed={item === tab} onClick={() => setTab(item)} className={`relative min-h-11 shrink-0 rounded-full px-5 text-sm font-bold transition-colors ${item === tab ? "text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
              {item === tab && <motion.span layoutId="showcase-tab" className="absolute inset-0 rounded-full bg-gray-950" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-7 min-h-[26rem]" aria-busy={busy}>
          {busy ? <div className="product-grid-responsive" aria-label="Loading products">{Array.from({ length: SHOWN }, (_, index) => <ProductCardSkeleton key={index} />)}</div>
            : !tab.category && error ? error
            : products.length === 0 ? <p className="rounded-3xl bg-orange-50 px-6 py-14 text-center font-semibold text-gray-700">These could not load right now. <Link href={tab.href} className="font-bold text-orange-700 underline">Open the shop</Link></p>
            : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={tab.label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="product-grid-responsive">
                  {products.map((product, index) => <ProductCard key={product.id} product={product} index={index} eagerImage={index === 0} />)}
                </motion.div>
              </AnimatePresence>
            )}
        </div>
        <Link href={tab.href} className="storefront-motion-target mt-9 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-gray-950 px-6 text-sm font-black text-white hover:bg-gray-800">See all {tab.category ? tab.label.toLowerCase() : "products"} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
