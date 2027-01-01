import { WATER_BOTTLE_PHOTO_FRONT } from "@/lib/legacy-mockup-url";
import { motion } from "framer-motion";
import { Paintbrush, ShoppingCart, Zap, Star, Package, Shield } from "lucide-react";
import { Link } from "wouter";
import { useListProducts } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { getCustomerProductImage } from "@/lib/product-options";

const TRUST_ITEMS = [
  { icon: Paintbrush, label: "Free Editing" },
  { icon: Star, label: "HD Print" },
  { icon: Shield, label: "Safe Delivery" },
  { icon: Package, label: "Gift Wrapping" },
];

const cardVariant = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.55, ease: [0.23, 1, 0.32, 1] as [number, number, number, number] },
  }),
};

interface DisplayProduct {
  id: string | number;
  name: string;
  emoji?: string;
  imageUrl?: string | null;
  description?: string | null;
  price: number;
  discountPrice?: number | null;
  tag?: string;
  tagColor?: string;
  highlight?: boolean;
  href: string;
}

function SkeletonCard() {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white overflow-hidden animate-pulse">
      <div className="p-5 space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-gray-100" />
        <div className="h-4 bg-gray-100 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="h-8 bg-gray-100 rounded w-1/3 mt-4" />
        <div className="h-10 bg-gray-100 rounded-xl mt-2" />
      </div>
    </div>
  );
}

export function ProductOffersSection({ fullPage = false }: { fullPage?: boolean }) {
  const { data, isLoading } = useListProducts({ limit: 100 });

  const liveProducts: DisplayProduct[] = (() => {
    const all = data?.products ?? [];
    const specialOfferTagged = all.filter((p) => {
      const tags: string[] = Array.isArray(p.tags) ? (p.tags as unknown as string[]) : [];
      return tags.includes("special-offer");
    });
    const discounted = all
      .filter((p) => p.discountPrice && parseFloat(String(p.discountPrice)) < parseFloat(String(p.price)))
      .sort((a, b) => {
        const pa = parseFloat(String(a.price)); const da = parseFloat(String(a.discountPrice ?? a.price));
        const pb = parseFloat(String(b.price)); const db = parseFloat(String(b.discountPrice ?? b.price));
        const savA = ((pa - da) / pa) * 100;
        const savB = ((pb - db) / pb) * 100;
        return savB - savA;
      });
    const merged = [...specialOfferTagged, ...discounted.filter(p => {
      const tags: string[] = Array.isArray(p.tags) ? (p.tags as unknown as string[]) : [];
      return !tags.includes("special-offer");
    })];
    // Only real reductions. Never fill the page with full-price items.
    const source = merged;
    return source.slice(0, 24).map((p, i) => {
      const price = parseFloat(String(p.price));
      const discountPrice = p.discountPrice ? parseFloat(String(p.discountPrice)) : null;
      return {
        id: p.id,
        name: p.name,
        imageUrl: p.imageUrl,
        description: p.description,
        price,
        discountPrice,
        highlight: i === 0,
        tag: (() => {
          if (!discountPrice) return undefined;
          const pct = Math.round(((price - discountPrice) / price) * 100);
          if (i === 0) return "BEST DEAL";
          if (pct >= 30) return `${pct}% OFF`;
          if (pct >= 15) return "ON SALE";
          return undefined;
        })(),
        tagColor: (() => {
          if (!discountPrice) return undefined;
          const pct = Math.round(((price - discountPrice) / price) * 100);
          if (i === 0) return "#E85D04";
          if (pct >= 30) return "#16a34a";
          return "#2563eb";
        })(),
        href: `/product/${p.slug || p.id}`,
      };
    });
  })();

  const products = liveProducts;

  return (
    <section
      id="product-offers"
      className="py-20 px-4 relative overflow-hidden"
      style={{ background: "linear-gradient(180deg, #ffffff 0%, #fff8f3 50%, #ffffff 100%)" }}
    >
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: "radial-gradient(circle,#E85D04 1px,transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-4"
            style={{ background: "#fff4ee", color: "#E85D04", border: "1.5px solid #fdd5b4" }}
          >
            <Zap className="w-4 h-4" /> Special Offers
          </div>
          <h2
            className="font-display font-black leading-tight text-gray-900 mb-3"
            style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", letterSpacing: "-0.03em" }}
          >
            Reduced right now
          </h2>
          <p className="text-gray-500 text-base max-w-xl mx-auto">
            The crossed-out price is the normal price in our shop.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mb-12"
        >
          {TRUST_ITEMS.map((t) => (
            <div
              key={t.label}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold"
              style={{ background: "#fff4ee", color: "#E85D04", border: "1px solid #fdd5b4" }}
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </div>
          ))}
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <p className="text-lg font-bold text-gray-900">Nothing is reduced today</p>
            <p className="mt-1 text-sm text-gray-600">Groups of 15 or more always get a lower price.</p>
            <Link href="/bulk-orders" className="mt-4 inline-flex min-h-12 items-center rounded-xl bg-orange-700 px-5 font-bold text-white">See group prices</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map((product, i) => {
              const isHighlight = !!product.highlight;
              const hasDiscount =
                product.discountPrice != null && product.discountPrice < product.price;
              const savings = hasDiscount
                ? Math.round(product.price - (product.discountPrice ?? product.price))
                : 0;
              const discountPct = hasDiscount
                ? Math.round(
                    ((product.price - (product.discountPrice ?? product.price)) / product.price) *
                      100,
                  )
                : 0;

              return (
                <motion.div
                  key={String(product.id)}
                  custom={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={cardVariant}
                  whileHover={{ y: -4, transition: { duration: 0.25 } }}
                  className="relative flex flex-col rounded-3xl border overflow-hidden transition-shadow hover:shadow-2xl"
                  style={{
                    background: isHighlight
                      ? "linear-gradient(145deg, #fff8f3, #fff4ee)"
                      : "white",
                    borderColor: isHighlight ? "#fdd5b4" : "#f0ede8",
                    boxShadow: isHighlight
                      ? "0 4px 24px rgba(232,93,4,0.18), 0 1px 4px rgba(0,0,0,0.06)"
                      : "0 1px 6px rgba(0,0,0,0.05)",
                  }}
                >
                  {isHighlight && (
                    <div
                      className="absolute inset-0 rounded-3xl pointer-events-none"
                      style={{ border: "2px solid #E85D04", boxShadow: "inset 0 0 0 1px #fdd5b4" }}
                    />
                  )}

                  {product.tag && (
                    <div className="absolute top-3 right-3 z-10">
                      <span
                        className="px-2.5 py-1 rounded-full text-[10px] font-black text-white uppercase tracking-wide"
                        style={{ background: product.tagColor ?? "#E85D04" }}
                      >
                        {product.tag}
                      </span>
                    </div>
                  )}

                  <div className="p-5 flex flex-col flex-1">
                    {getCustomerProductImage(product) ? (
                      <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden mb-4 bg-gray-50">
                        <img
                          src={getCustomerProductImage(product) || undefined}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    ) : (
                      <div
                        className={`${isHighlight ? "text-5xl" : "text-4xl"} mb-3`}
                        aria-hidden="true"
                      >
                        {product.emoji ?? "🎁"}
                      </div>
                    )}

                    <h3
                      className={`font-black text-gray-900 leading-tight mb-1 ${
                        isHighlight ? "text-lg" : "text-base"
                      }`}
                    >
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="text-xs text-gray-500 mb-4 leading-relaxed line-clamp-2">
                        {product.description}
                      </p>
                    )}

                    <div className="mt-auto">
                      {hasDiscount && (
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm text-gray-400 line-through font-medium">
                            ৳{product.price.toLocaleString()}
                          </span>
                          {savings > 0 && (
                            <span
                              className="text-[10px] font-black px-2 py-0.5 rounded-full text-white"
                              style={{ background: "#16a34a" }}
                            >
                              Save ৳{savings.toLocaleString()}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-end gap-1 mb-4">
                        <span
                          className={`font-black leading-none ${isHighlight ? "text-4xl" : "text-3xl"}`}
                          style={{ color: "#E85D04" }}
                        >
                          ৳{(product.discountPrice ?? product.price).toLocaleString()}
                        </span>
                        <span className="text-xs text-gray-400 mb-1">Tk</span>
                      </div>

                      {isHighlight && savings > 0 && (
                        <div className="text-[11px] text-orange-700 font-bold mb-3 flex items-center gap-1">
                          <Star className="w-3 h-3 fill-orange-500 text-orange-500" /> Best value
                          — save ৳{savings.toLocaleString()}!
                        </div>
                      )}

                      {discountPct > 0 && !isHighlight && (
                        <div className="text-[11px] text-green-700 font-bold mb-3 flex items-center gap-1">
                          <Zap className="w-3 h-3" /> {discountPct}% off
                        </div>
                      )}

                      {/* One button: the studio has its own prices, so sending people
                          there from an offer lost them the reduced price. */}
                      <Link
                        href={product.href}
                        aria-label={`Order ${product.name}`}
                        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-orange-700 px-4 text-sm font-black text-white transition-colors hover:bg-orange-800"
                      >
                        <ShoppingCart className="h-4 w-4" aria-hidden="true" /> Order at this price
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-12 py-5 px-6 rounded-2xl flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-sm font-semibold text-gray-600"
          style={{ background: "#f9fafb", border: "1px solid #e9e9e9" }}
        >
          {[
            "Free Image Editing Included",
            "Fully Customized Just for You",
            "We Accept Any Custom Request",
            "HD Print Quality Guaranteed",
          ].map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
              {t}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
