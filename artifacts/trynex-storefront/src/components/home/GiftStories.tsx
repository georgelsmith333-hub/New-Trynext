import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const HAMPERS = [
  { slug: "rose-and-gold", name: "Rose & Gold Bouquet", from: "৳2,500" },
  { slug: "first-anniversary", name: "First Anniversary Box", from: "৳3,900" },
  { slug: "balloon-pop-birthday", name: "Balloon Pop Birthday", from: "৳3,200" },
  { slug: "ma-with-love", name: "Ma, With Love", from: "৳2,500" },
  { slug: "eid-morning", name: "Eid Morning Hamper", from: "৳2,800" },
];

/** A swipeable row of gift hampers. Prices are checked against hamperIdeas.ts in a test. */
export const HOME_HAMPERS = HAMPERS;

export function GiftStories() {
  return (
    <section className="overflow-hidden bg-[#fff3ec] px-4 py-16 md:py-24" data-testid="section-gifts" aria-labelledby="gift-heading">
      <div className="container-wide mx-auto md:px-8 lg:px-16">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-xl">
          <h2 id="gift-heading" className="font-display text-3xl font-black leading-[1.05] tracking-tight text-gray-950 sm:text-5xl">Send more than a shirt</h2>
          <p className="mt-3 text-base leading-7 text-gray-700">Flowers, chocolate, balloons and a printed gift in one box. Choose an idea, change what you like.</p>
        </div>
        <Link href="/hampers" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-orange-800 hover:text-orange-900">All gift hampers <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>
      <ul className="mt-9 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:gap-5" style={{ scrollbarWidth: "none" }}>
        {HAMPERS.map((hamper, index) => (
          <motion.li key={hamper.slug} initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6, delay: Math.min(index, 3) * 0.07, ease: [0.22, 1, 0.36, 1] }} className="w-[78vw] max-w-[25rem] shrink-0 snap-start sm:w-[23rem]">
            <Link href="/hampers#ideas" className="storefront-motion-target bento-card block overflow-hidden rounded-[2rem] bg-white">
              <span className="block overflow-hidden"><img src={`/images/hampers/${hamper.slug}.webp`} alt={hamper.name} width={1000} height={753} loading="lazy" decoding="async" className="bento-photo aspect-[4/3] w-full object-cover" /></span>
              <span className="flex items-center justify-between gap-3 p-5"><span className="font-display text-lg font-black leading-tight text-gray-950">{hamper.name}</span><span className="shrink-0 text-sm font-bold text-gray-700">From {hamper.from}</span></span>
            </Link>
          </motion.li>
        ))}
      </ul>
      </div>
    </section>
  );
}
