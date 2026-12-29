import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

// A short copy of four guide titles, so the homepage does not have to download
// every article. editorialGuides.test.ts fails if these drift from the guides.
export const HOME_GUIDES = [
  { slug: "reunion-tshirt-guide-school-college-bangladesh", title: "School and College Reunion T-Shirts: A Complete Planning Guide", category: "Reunion", cover: "/assets/products/optimized/tshirt_leaf.webp" },
  { slug: "320-vs-340-gsm-hoodie-guide", title: "320 GSM or 340 GSM Hoodie: Which Should You Choose?", category: "Fabric and Print", cover: "/assets/products/optimized/hoodie_essential.webp" },
  { slug: "photo-tshirt-print-quality-tips", title: "Photo T-Shirts: How to Choose a Picture That Prints Well", category: "Design Tips", cover: "/assets/products/optimized/tshirt_sorry.webp" },
  { slug: "custom-tshirt-order-bangla-guide", title: "অনলাইনে কাস্টম টি-শার্ট অর্ডার করার সহজ নিয়ম", category: "বাংলা গাইড", cover: "/assets/products/optimized/tshirt_gaming.webp" },
];

export function HomeGuides({ title }: { title?: string }) {
  return (
    <section className="bg-white px-4 py-16">
      <div className="container-wide mx-auto md:px-8 lg:px-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-black tracking-tight text-gray-900 sm:text-4xl">{title || "Read before you order"}</h2>
          <Link href="/blog" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-orange-700 hover:text-orange-800">
            All articles <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="-mx-8 flex snap-x snap-mandatory scroll-px-8 gap-4 overflow-x-auto px-8 pb-3 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0" style={{ scrollbarWidth: "none" }}>
          {HOME_GUIDES.map((guide, index) => (
            <motion.div
              key={guide.slug}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-auto"
            >
              <Link href={`/blog/${guide.slug}`} className="storefront-motion-target bento-card group block h-full">
                <div className="overflow-hidden rounded-3xl bg-orange-50">
                  <img src={guide.cover} alt="" width={480} height={480} loading="lazy" decoding="async" className="bento-photo aspect-[5/4] w-full object-cover mix-blend-multiply" />
                </div>
                <p className="mt-4 text-xs font-bold text-orange-700">{guide.category}</p>
                <h3 className="mt-1 text-base font-black leading-snug text-gray-900 group-hover:text-orange-700">{guide.title}</h3>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
