import type { CSSProperties } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { resetSurface, trackSurface } from "@/lib/surfaceMotion";

const PHOTO = "/assets/products/optimized/";

type Card = { href: string; title: string; desc: string; photo: string; tone: string; className?: string; wide?: boolean };

const CARDS: Card[] = [
  { href: "/custom-tshirt-bangladesh", title: "Custom T-Shirts", desc: "From ৳499", photo: "tshirt_abstract.webp", tone: "#FFF1E6" },
  { href: "/custom-hoodie-bangladesh", title: "Custom Hoodies", desc: "320 or 340 GSM", photo: "hoodie_quote.webp", tone: "#EAF3EC" },
  { href: "/custom-mugs-bangladesh", title: "Photo Mugs", desc: "From ৳399", photo: "mug_abstract.webp", tone: "#F3EEFB" },
  { href: "/birthday-gift-bangladesh", title: "Birthday Gifts", desc: "With their name", photo: "mug_birthday.webp", tone: "#FDECEF" },
  { href: "/corporate-gift-dhaka", title: "Offices & Factories", desc: "Your logo, a tax invoice, and sizes sorted by team", photo: "cap_logo.webp", tone: "#EEF1F5", className: "col-span-2", wide: true },
  { href: "/custom-gift-bangladesh", title: "Gifts for One Person", desc: "A single piece is a normal order for us", photo: "hoodie_love.webp", tone: "#FFF6DC", className: "col-span-2", wide: true },
];

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export function OccasionBento({ title }: { title?: string }) {
  return (
    <section className="bg-white px-4 py-16 md:py-20" data-testid="section-occasions">
      <div className="container-wide mx-auto md:px-8 lg:px-16">
        <motion.div {...rise(0)} className="mb-8 max-w-2xl md:mb-10">
          <h2 className="font-display text-3xl font-black tracking-tight text-gray-900 md:text-5xl">
            {title || "One piece or the whole batch"}
          </h2>
          <p className="mt-3 text-base text-gray-600">
            Start with the occasion. There is no minimum order, so a gift for one and shirts for five hundred begin the same way.
          </p>
        </motion.div>

        <div className="grid auto-rows-[11.5rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] md:grid-cols-4 md:gap-4">
          <motion.div {...rise(0.05)} className="col-span-2 row-span-2">
            <Link
              href="/bulk-orders?for=reunion"
              onPointerMove={trackSurface}
              onPointerLeave={resetSurface}
              className="storefront-motion-target lit-surface photo-fan group flex h-full flex-col justify-between overflow-hidden rounded-[2rem] p-6 text-white md:p-8"
              style={{ background: "linear-gradient(150deg, #1C1009 0%, #3B1A08 55%, #A84303 100%)" }}
            >
              <div className="relative z-10 max-w-[17rem]">
                <h3 className="font-display text-2xl font-black leading-tight md:text-4xl">Reunion &amp; batch T‑shirts</h3>
                <p className="mt-2 text-sm text-orange-100/90 md:text-base">School, college, university. A name on every back.</p>
              </div>
              <span className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-black text-orange-700">
                Plan your order <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="pointer-events-none absolute bottom-8 right-0 h-[52%] w-[60%] md:-bottom-6 md:h-[66%] md:w-[54%]" aria-hidden="true">
                <div className="photo-fan-inner">
                  {[
                    { src: "longsleeve_waffle.webp", style: { left: "2%", top: "26%", "--r": "-10deg", "--z": "0px" } },
                    { src: "tshirt_retro.webp", style: { left: "36%", top: "4%", "--r": "7deg", "--z": "46px" } },
                  ].map((card) => (
                    <div key={card.src} className="photo-fan-card w-[56%]" style={card.style as CSSProperties}>
                      <img src={PHOTO + card.src} alt="" width={480} height={480} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            </Link>
          </motion.div>

          {CARDS.map((card, index) => (
            <motion.div key={card.href} {...rise(0.08 + index * 0.05)} className={card.className}>
              <Link
                href={card.href}
                onPointerMove={trackSurface}
                onPointerLeave={resetSurface}
                className="storefront-motion-target bento-card lit-surface relative flex h-full overflow-hidden rounded-[1.75rem] p-4 sm:p-5"
                style={{ background: card.tone }}
              >
                <div className={`relative z-10 ${card.wide ? "max-w-[55%] self-end" : ""}`}>
                  <h3 className="text-base font-black leading-tight text-gray-900 sm:text-lg">{card.title}</h3>
                  <p className="mt-1 text-xs font-medium text-gray-600 sm:text-sm">{card.desc}</p>
                </div>
                <img
                  src={PHOTO + card.photo}
                  alt=""
                  width={320}
                  height={320}
                  loading="lazy"
                  decoding="async"
                  className={`bento-photo pointer-events-none absolute mix-blend-multiply ${card.wide ? "-right-2 top-1/2 h-[94%] w-auto -translate-y-1/2 sm:right-3" : "-bottom-2 right-0 w-[64%] sm:w-[62%]"}`}
                />
              </Link>
            </motion.div>
          ))}
          {[
            { href: "/beauty", title: "Beauty & personal care", desc: "Skincare, makeup, hair and men's grooming", photo: "/images/guides/beauty-serum.jpg" },
            { href: "/hampers", title: "Gift hampers", desc: "Flowers, chocolate, balloons and something personal", photo: "/images/guides/hamper-anniversary.jpg" },
          ].map((card, index) => (
            <motion.div key={card.href} {...rise(0.1 + index * 0.05)} className="col-span-2">
              <Link href={card.href} className="storefront-motion-target bento-card relative flex h-full items-end overflow-hidden rounded-[1.75rem] bg-[#3A1420] p-5 text-white">
                <img src={card.photo} alt="" width={960} height={600} loading="lazy" decoding="async" className="bento-photo absolute inset-0 h-full w-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" aria-hidden="true" />
                <span className="relative">
                  <span className="block font-display text-xl font-black leading-tight sm:text-2xl">{card.title}</span>
                  <span className="mt-1 block text-sm font-medium text-white/90">{card.desc}</span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
