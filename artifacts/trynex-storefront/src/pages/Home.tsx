import { WATER_BOTTLE_PHOTO_FRONT } from "@/lib/legacy-mockup-url";
import { Link, useLocation } from "wouter";
import { prefetchDesignStudio } from "@/lib/prefetch";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { ConnectWithUs } from "@/components/ConnectWithUs";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import SpinWheel from "@/components/SpinWheel";
import { useListProducts, useGetTestimonials } from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";
import { getApiUrl } from "@/lib/utils";
import { resetSurface, trackSurface } from "@/lib/surfaceMotion";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import {
  ArrowRight, Sparkles, Zap, Package, Star, Check, Truck,
  ShieldCheck, Clock, Palette, Layers, Award, ChevronRight,
  Users, Flame, Shirt, Coffee, Crown, TrendingUp, Eye
} from "lucide-react";
import { motion, useInView } from "framer-motion";
import React, { lazy, Suspense, useRef, useEffect, useState, useCallback, useMemo } from "react";
import { HomeGuides } from "@/components/home/HomeGuides";
import { GiftStories } from "@/components/home/GiftStories";
import { useSiteTheme } from "@/themes/SiteTheme";
import { LiveMaker } from "@/components/home/LiveMaker";
import { ProductShowcase } from "@/components/home/ProductShowcase";
import { OccasionBento } from "@/components/home/OccasionBento";
import { TypewriterHero } from "@/components/home/TypewriterHero";
import {
  defaultHomeLayout, parseHomeLayout, HOME_SECTION_PADDING_CLASS,
  type HomeSectionSettings, type HomeSectionType,
} from "@/lib/homepageLayout";
import { joinNames, useAcceptedWallets, type PaymentName } from "@/lib/paymentNames";

const Hero3D = lazy(() => import("@/themes/three-d/Hero3D"));
const GiftRing = lazy(() => import("@/themes/three-d/GiftRing"));

const MARQUEE_ITEMS = [
  "PREMIUM QUALITY", "CUSTOM DESIGNS", "FAST DELIVERY", "MADE IN BANGLADESH",
  "YOU IMAGINE WE CRAFT", "LIMITED EDITION", "EXCLUSIVE DROPS", "100% AUTHENTIC",
  "FULL-COLOUR DTF PRINT", "NO MINIMUM ORDER"
];

const FEATURES = [
  {
    icon: Palette,
    title: "100% Custom Design",
    desc: "Every piece crafted to your exact vision — from concept sketch to wearable masterpiece, delivered to your door.",
    color: "var(--color-primary)",
    bg: "#fff4ee",
    badge: "Unlimited Creativity"
  },
  {
    icon: Zap,
    title: "Hurry-Up Orders",
    desc: "Standard delivery takes 3–5 days. For a special date, ask us. Sometimes we can finish in as little as 24 hours.",
    color: "#d97706",
    bg: "#fffbeb",
    badge: "When it matters"
  },
  {
    icon: Layers,
    title: "Premium Materials",
    desc: "100% cotton tees, cotton-polyester blends, and hoodies in 320 or 340 GSM fleece, finished with full-colour DTF prints.",
    color: "#16a34a",
    bg: "#f0fdf4",
    badge: "Your choice of fabric"
  },
];

const PROCESS = [
  { step: "01", title: "Choose & Design", desc: "Pick your product and share your design — or let our team help create something incredible.", icon: Palette },
  { step: "02", title: "We Craft It", desc: "Our artisans use premium fabrics and state-of-the-art printing to bring your vision to life.", icon: Layers },
  { step: "03", title: "Fast Delivery", desc: "Packed with care, delivered express anywhere in Bangladesh in 3–5 days.", icon: Truck },
];

const BASE_STATS = [
  { value: "6", suffix: "", label: "Product Families", icon: Shirt, color: "var(--color-primary)" },
  { value: "2", suffix: "", label: "T-Shirt Print Sides", icon: Layers, color: "#2563eb" },
  { value: "25", suffix: "%", label: "Advance at Checkout", icon: ShieldCheck, color: "#d97706" },
  { value: "64", suffix: "", label: "Districts Served", icon: Truck, color: "#16a34a" },
];

const CATEGORIES = [
  { name: "T-Shirts",      icon: "tshirt",      desc: "100% cotton or blend",       count: "Starting ৳499",   color: "#fff4ee", accent: "var(--color-primary)", href: "/products?category=t-shirts" },
  { name: "Long Sleeve",  icon: "longsleeve",  desc: "Comfort fit long sleeves",     count: "Starting ৳825",   color: "#f0f7ff", accent: "#2563eb",             href: "/products?category=long-sleeve-shirts" },
  { name: "Hoodies",       icon: "hoodie",       desc: "320 or 340 GSM fleece",       count: "Starting ৳1,299", color: "#ecfeff", accent: "#0891b2",             href: "/products?category=hoodies" },
  { name: "Mugs",          icon: "mug",          desc: "Ceramic & sublimation",       count: "Starting ৳399",   color: "#fdf4ff", accent: "#9333ea",             href: "/products?category=mugs" },
  { name: "Caps",          icon: "cap",          desc: "Your name or logo",       count: "Starting ৳499",   color: "#f0fdf4", accent: "#16a34a",             href: "/products?category=caps" },
  { name: "Water Bottles", icon: "waterbottle",  desc: "600ml aluminium custom",      count: "Starting ৳725",   color: "#eff6ff", accent: "#2563eb",             href: "/products?category=water-bottles" },
];


const PAYMENT_METHODS = [
  {
    name: "bKash", shortName: "bKash",
    color: "#e2136e", textColor: "#fff", bg: "#e2136e",
    labelStyle: { fontFamily: "serif", fontStyle: "italic", fontWeight: 900, letterSpacing: "-0.02em" },
  },
  {
    name: "Nagad", shortName: "Nagad",
    color: "#f7941d", textColor: "#fff", bg: "#f7941d",
    labelStyle: { fontWeight: 900, letterSpacing: "0.02em" },
  },
  {
    name: "Rocket", shortName: "Rocket",
    color: "#8c3494", textColor: "#fff", bg: "#8c3494",
    labelStyle: { fontWeight: 900 },
  },
  {
    name: "uPay", shortName: "uPay",
    color: "#1d4ed8", textColor: "#fff", bg: "#1d4ed8",
    labelStyle: { fontWeight: 900 },
  },
  {
    name: "Visa", shortName: "VISA",
    color: "#1a1f71", textColor: "#fff", bg: "#1a1f71",
    labelStyle: { fontFamily: "serif", fontWeight: 900, letterSpacing: "0.1em" },
  },
];

/**
 * 24/7 rolling flash-sale countdown (Bangladesh Standard Time = UTC+6).
 * The day is split into two 12-hour windows:
 *   00:00–12:00 BST  → "Day Flash Sale"   (timer counts to 12:00 noon)
 *   12:00–24:00 BST  → "Night Flash Sale" (timer counts to midnight)
 * The timer ALWAYS has a positive value — it resets the instant it hits 0.
 */
function AnimatedCounter({ target, suffix = "", duration = 2200 }: { target: string; suffix?: string; duration?: number }) {
  const numTarget = parseFloat(target);
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const startedRef = useRef(false);

  const startCount = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const t0 = Date.now();
    const tick = () => {
      const elapsed = Date.now() - t0;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.round(eased * numTarget));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [numTarget, duration]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      startCount();
      return;
    }
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) startCount(); }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [startCount]);

  return <span ref={ref}>{display.toLocaleString()}{suffix}</span>;
}


function SplitTextReveal({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const prefersReduced = usePrefersReducedMotion();

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  const words = text.split(" ");
  return (
    <span ref={ref} className={className} aria-label={text}>
      {words.map((word, wi) => (
        <span key={wi} style={{ display: 'inline-block', whiteSpace: 'pre' }}>
          <motion.span
            style={{ display: 'inline-block' }}
            initial={{ opacity: 0, y: 24, rotateX: -30 }}
            animate={inView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
            transition={{
              duration: 0.45,
              delay: delay + wi * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
          </motion.span>
          {wi < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mql.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);
  return reduced;
}


function useMagneticEffect<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isMobile) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setPos({
      x: (e.clientX - cx) * 0.35,
      y: (e.clientY - cy) * 0.35,
    });
  }, [isMobile]);

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
    setPos({ x: 0, y: 0 });
  }, []);

  const magneticStyle: React.CSSProperties = {
    transform: hovered ? `translate(${pos.x}px, ${pos.y}px)` : 'translate(0,0)',
    transition: hovered ? 'transform 0.15s ease' : 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)',
  };

  const eventHandlers = {
    onMouseEnter: () => setHovered(true),
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
  };

  return { ref, magneticStyle, eventHandlers };
}

function MagneticButton({ children, className, style, href, onClick, onMouseEnter, onTouchStart }: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  href?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onTouchStart?: () => void;
}) {
  const linkMagnet = useMagneticEffect<HTMLAnchorElement>();
  const btnMagnet = useMagneticEffect<HTMLButtonElement>();
  const [, navigate] = useLocation();

  if (href) {
    return (
      <a
        ref={linkMagnet.ref}
        href={href}
        onClick={(e) => { e.preventDefault(); navigate(href); }}
        className={className}
        style={{ ...style, ...linkMagnet.magneticStyle }}
        {...linkMagnet.eventHandlers}
        onMouseEnter={() => { linkMagnet.eventHandlers?.onMouseEnter?.(); onMouseEnter?.(); }}
        onTouchStart={onTouchStart}
      >
        {children}
      </a>
    );
  }
  return (
    <button
      ref={btnMagnet.ref}
      onClick={onClick}
      className={className}
      style={{ ...style, ...btnMagnet.magneticStyle }}
      {...btnMagnet.eventHandlers}
    >
      {children}
    </button>
  );
}

function HowItWorksConnector({ active }: { active: boolean }) {
  return (
    <svg
      className="hidden md:block absolute top-10 left-1/2 w-full"
      height="2"
      style={{ overflow: 'visible', zIndex: 0 }}
      aria-hidden="true"
    >
      <line
        x1="0" y1="1" x2="100%" y2="1"
        stroke="url(#connectorGrad)"
        strokeWidth="2"
        strokeDasharray="200"
        strokeDashoffset={active ? 0 : 200}
        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.22,1,0.36,1)' }}
      />
      <defs>
        <linearGradient id="connectorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fb8500" />
          <stop offset="100%" stopColor="#fbd580" />
        </linearGradient>
      </defs>
    </svg>
  );
}

type PublicStats = {
  todayOrders: number;
  totalOrders: number;
  minutesSinceLastOrder: number | null;
} | null;

function usePublicStats(): PublicStats {
  const [stats, setStats] = useState<PublicStats>(null);

  useEffect(() => {
    const fetchStats = () =>
      fetch(getApiUrl("/api/public-stats"))
        .then(r => r.ok ? r.json() : null)
        .then(data => { if (data) setStats(data); })
        .catch(() => {});

    fetchStats();
    const id = setInterval(fetchStats, 60000);
    return () => clearInterval(id);
  }, []);

  return stats;
}

function LiveSocialProof({ stats, primaryColor = 'var(--color-primary)' }: { stats: PublicStats; primaryColor?: string }) {
  if (!stats) return null;

  const lastOrderLabel = stats.minutesSinceLastOrder === null
    ? null
    : stats.minutesSinceLastOrder < 2
    ? "Last order just now"
    : stats.minutesSinceLastOrder < 60
    ? `Last order ${stats.minutesSinceLastOrder}m ago`
    : stats.minutesSinceLastOrder < 1440
    ? `Last order ${Math.floor(stats.minutesSinceLastOrder / 60)}h ago`
    : "Last order today";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-3"
    >
      {stats.todayOrders > 0 && (
        <span className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold"
          style={{ background: '#fff4ee', color: primaryColor, border: '1.5px solid #fdd5b4' }}>
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-2 h-2 rounded-full inline-block"
            style={{ background: primaryColor }}
          />
          {stats.todayOrders.toLocaleString()} orders placed today
        </span>
      )}
      {stats.todayOrders === 0 && stats.totalOrders > 0 && (
        <span className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold"
          style={{ background: '#fff4ee', color: primaryColor, border: '1.5px solid #fdd5b4' }}>
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-2 h-2 rounded-full inline-block"
            style={{ background: primaryColor }}
          />
          {stats.totalOrders.toLocaleString()} orders placed
        </span>
      )}
      {lastOrderLabel && (
        <span className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold"
          style={{ background: '#f0fdf4', color: '#16a34a', border: '1.5px solid #bbf7d0' }}>
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
            className="w-2 h-2 rounded-full inline-block"
            style={{ background: '#16a34a' }}
          />
          {lastOrderLabel}
        </span>
      )}
    </motion.div>
  );
}

export default function Home() {
  // The home page only displays 20 curated cards. Keep the initial payload
  // bounded so a mobile visitor does not download the full catalogue merely
  // to choose those cards client-side.
  const { data: productsData, isLoading, isError, refetch } = useListProducts({ limit: 24, includeTotal: false });
  const { data: testimonialsData } = useGetTestimonials();
  const publicStats = usePublicStats();
  const [spinWheelOpen, setSpinWheelOpen] = useState(false);
  const allProducts = productsData?.products || [];
  const featuredProducts = useMemo(() => {
    const categoryMatchers: Array<(product: typeof allProducts[number]) => boolean> = [
      p => /t-?shirt|tee/i.test(`${p.categoryName || ""} ${p.name}`),
      p => /hoodie|sweatshirt/i.test(`${p.categoryName || ""} ${p.name}`),
      p => /mug|cup/i.test(`${p.categoryName || ""} ${p.name}`),
      p => /cap|hat/i.test(`${p.categoryName || ""} ${p.name}`),
      p => /long.?sleeve/i.test(`${p.categoryName || ""} ${p.name}`),
      p => /bottle|flask|canteen/i.test(`${p.categoryName || ""} ${p.name}`),
    ];
    const ranked = [...allProducts].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || (b.id || 0) - (a.id || 0));
    const buckets = categoryMatchers.map(match => ranked.filter(match));
    const selected: typeof ranked = [];
    const selectedIds = new Set<number>();
    let round = 0;
    while (selected.length < 20 && round < 20) {
      for (const bucket of buckets) {
        const product = bucket[round];
        if (product && !selectedIds.has(product.id)) {
          selected.push(product);
          selectedIds.add(product.id);
        }
        if (selected.length >= 20) break;
      }
      round += 1;
    }
    for (const product of ranked) {
      if (selected.length >= 20) break;
      if (!selectedIds.has(product.id)) selected.push(product);
    }
    return selected.slice(0, 20);
  }, [allProducts]);
  const dynamicTestimonials = testimonialsData?.testimonials || [];
  const howItWorksRef = useRef<HTMLDivElement>(null);
  const howItWorksInView = useInView(howItWorksRef, { once: true, margin: "-80px" });
  const settings = useSiteSettings();
  const wallets = useAcceptedWallets();
  const is3D = useSiteTheme() === "3d-dynamic";

  const testimonials = dynamicTestimonials.map(t => ({
    name: t.name,
    role: t.role || "",
    stars: typeof t.stars === "number" && t.stars > 0 ? t.stars : null,
    text: t.body,
    location: t.location || "",
  }));

  // Page Builder: render sections in the admin-saved order/visibility, or the
  // built-in default order when no layout has been published.
  const homeLayout = useMemo(
    () => parseHomeLayout(settings.homepage_layout) ?? defaultHomeLayout(),
    [settings.homepage_layout],
  );
  const renderHomeSections = (
    blocks: Record<HomeSectionType, (c: HomeSectionSettings) => React.ReactNode>,
  ) => homeLayout.filter(section => section.visible).map(section => {
    const node = blocks[section.type]?.(section.settings);
    if (!node) return null;
    const { bgColor, padding } = section.settings;
    const className = [
      "home-section",
      bgColor ? "home-section-custom-bg" : "",
      padding ? HOME_SECTION_PADDING_CLASS[padding] : "",
    ].filter(Boolean).join(" ");
    const style = bgColor ? ({ "--home-section-bg": bgColor } as React.CSSProperties) : undefined;
    // The hero renders above the fold on first paint — it should be there
    // immediately, not wait for a scroll-triggered reveal. Every other
    // section gets a restrained fade-and-rise as it enters the viewport;
    // MotionConfig reducedMotion="user" (App.tsx) makes this a no-op for
    // anyone with prefers-reduced-motion set, with zero extra code here.
    if (section.type === "hero") {
      return (
        <div key={section.id} className={className} data-home-section={section.type} style={style}>
          {node}
        </div>
      );
    }
    return (
      <motion.div
        key={section.id}
        className={className}
        data-home-section={section.type}
        style={style}
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15, margin: "0px 0px -80px 0px" }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        {node}
      </motion.div>
    );
  });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SEOHead
        title="Premium Custom Apparel Bangladesh | Custom T-Shirts, Hoodies & Gifts"
        description="Trynext Lifestyle offers custom T-shirts, hoodies, mugs, and gift hampers with delivery across Bangladesh."
        canonical="/"
        keywords="custom t-shirt bangladesh, premium apparel bangladesh, custom hoodie bd, custom mug bd, custom cap bangladesh, gift hamper dhaka, personalized gifts bd, কাস্টম টি-শার্ট, কাস্টম হুডি বাংলাদেশ, ট্রাইনেক্স"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "ClothingStore",
            "name": settings.siteName || "Trynext Lifestyle",
            "alternateName": "Trynext",
            "url": "https://trynext.shop",
            "logo": "https://trynext.shop/apple-touch-icon.png",
            "image": "https://trynext.shop/opengraph.jpg",
            "description": "Custom apparel and gifts in Bangladesh. Custom T-shirts, Hoodies, Mugs & Caps with fast nationwide delivery.",
            ...(settings.phone ? { "telephone": settings.phone } : {}),
            ...(settings.email ? { "email": settings.email } : {}),
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "Dhaka",
              "addressLocality": "Dhaka",
              "addressRegion": "Dhaka Division",
              "addressCountry": "BD"
            },
            "areaServed": { "@type": "Country", "name": "Bangladesh" },
            "currenciesAccepted": "BDT",
            "paymentAccepted": `${wallets.join(", ")} (25% advance or full payment; balance on delivery)`,
            "priceRange": "৳399 - ৳3,999",
            "openingHoursSpecification": [
              { "@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"], "opens": "00:00", "closes": "23:59" }
            ],
            ...(settings.phone ? {
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": settings.phone,
                "contactType": "customer service",
                "areaServed": "BD",
                "availableLanguage": ["English", "Bengali"]
              }
            } : {}),
            "sameAs": [
              "https://www.facebook.com/trynextlifestyle",
              "https://www.instagram.com/trynextlifestyle"
            ],
            "hasOfferCatalog": {
              "@type": "OfferCatalog",
              "name": "Custom Apparel & Gifts",
              "itemListElement": [
                { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Custom T-Shirt", "description": "Custom T-shirt in 100% cotton or cotton-polyester blend" } },
                { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Custom Hoodie", "description": "Custom hoodie in 320 GSM or 340 GSM fleece" } },
                { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Custom Mug", "description": "11oz ceramic custom mug" } },
                { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Gift Hamper", "description": "Curated premium gift hampers Bangladesh" } }
              ]
            }
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
             "name": settings.siteName || "Trynext Lifestyle",
            "url": "https://trynext.shop",
            "logo": { "@type": "ImageObject", "url": "https://trynext.shop/apple-touch-icon.png", "width": 180, "height": 180 },
             ...(settings.phone ? { "contactPoint": { "@type": "ContactPoint", "telephone": settings.phone, "contactType": "sales", "areaServed": "BD" } } : {}),
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
             "name": settings.siteName || "Trynext Lifestyle",
            "url": "https://trynext.shop",
            "potentialAction": {
              "@type": "SearchAction",
              "target": { "@type": "EntryPoint", "urlTemplate": "https://trynext.shop/products?search={search_term_string}" },
              "query-input": "required name=search_term_string",
            },
          },
        ]}
      />
      <Navbar />
      <SpinWheel autoOpen forceOpen={spinWheelOpen} onClose={() => setSpinWheelOpen(false)} />

      {renderHomeSections({
        hero: () => is3D
          ? <ErrorBoundary section="hero" fallback={<TypewriterHero />}><Suspense fallback={<div className="min-h-[100svh]" />}><Hero3D /></Suspense></ErrorBoundary>
          : <TypewriterHero />,
        /* MARQUEE TICKER */
        announcement: () => (<section className="py-4 overflow-hidden border-y border-orange-100"
        style={{ background: 'linear-gradient(135deg, #FFF4EA, #FFF8F2)' }}>
        <div className="animate-marquee">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="flex items-center gap-4 px-6 text-sm font-black tracking-widest"
              style={{ color: 'var(--color-primary)' }}>
              {item}
              <Star className="w-3 h-3 fill-orange-400 text-orange-400" />
            </span>
          ))}
        </div>
      </section>
        ),
        /* PRODUCT SHOWCASE */
        "products": (c) => settings.sectionFeaturedEnabled !== false && (
          <ErrorBoundary section="featured products">
            <ProductShowcase
              title={c.title}
              featured={featuredProducts}
              loading={isLoading}
              error={isError ? (
            <div className="rounded-3xl border border-dashed border-orange-200 bg-orange-50/60 px-6 py-12 text-center" role="alert">
              <Package className="mx-auto mb-3 h-10 w-10 text-orange-400" aria-hidden="true" />
              <h3 className="font-display text-xl font-black text-gray-900">Featured products are taking a moment</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">The catalogue could not load right now. Try again or browse the full shop.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => void refetch()} className="min-h-11 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-2" data-testid="button-retry-featured-products">
                  Try again
                </button>
                <Link href="/products" className="inline-flex min-h-11 items-center rounded-xl border border-orange-200 bg-white px-5 py-2.5 text-sm font-bold text-orange-700 transition hover:bg-orange-50 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-2">
                  Browse the shop
                </Link>
              </div>
            </div>
              ) : null}
              offers={(
                <div className="flex flex-wrap gap-2">
                  <Link href="/products?tab=offers" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-orange-100 px-5 text-sm font-bold text-orange-900 hover:bg-orange-200">Current offers <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                  {settings.spinWheelEnabled !== false && <button type="button" onClick={() => setSpinWheelOpen(true)} data-testid="button-open-spin-wheel" className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-gray-800 ring-1 ring-gray-200 hover:bg-gray-50"><Sparkles className="h-4 w-4 text-orange-600" aria-hidden="true" /> Spin &amp; Win</button>}
                </div>
              )}
            />
          </ErrorBoundary>
        ),
        /* PAYMENT TRUST RIBBON */
        "payment-ribbon": () => (<section className="py-6 px-4 bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-3"
          >
            <p className="text-[11px] font-black uppercase tracking-widest text-gray-400 text-center">
              Accepted Payments
            </p>
            <div className="w-full overflow-x-auto no-scrollbar">
              <div className="flex items-center justify-center gap-2 sm:gap-3 min-w-max mx-auto px-2">
                {PAYMENT_METHODS.filter((pm) => pm.name === "Visa" || wallets.includes(pm.name as PaymentName)).map((pm, i) => (
                  <motion.div
                    key={pm.name}
                    initial={{ opacity: 0, scale: 0.85 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                    whileHover={{ y: -2, scale: 1.05 }}
                    className="cursor-default shrink-0"
                    title={pm.name}
                  >
                    <div
                      className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs text-white flex items-center shadow-sm"
                      style={{
                        background: pm.bg,
                        boxShadow: `0 2px 8px ${pm.color}30`,
                      }}
                    >
                      <span style={{ ...pm.labelStyle, color: pm.textColor, fontSize: '11px' }}>
                        {pm.shortName}
                      </span>
                    </div>
                  </motion.div>
                ))}
                <span className="flex items-center gap-1.5 text-xs font-bold text-green-600 px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl shrink-0"
                  style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0' }}>
                  <ShieldCheck className="w-3.5 h-3.5" /> 100% Secure
                </span>
              </div>
            </div>
            <LiveSocialProof stats={publicStats} primaryColor="var(--color-primary)" />
          </motion.div>
        </div>
      </section>
        ),
        /* CATEGORIES GRID */
        "categories": (c) => settings.sectionCategoriesEnabled !== false && (<section className="py-20 px-4" style={{ background: '#FAFAFA' }}>
        <div className="container-wide mx-auto px-4 md:px-8 lg:px-16">
          <div className="text-center mb-10 md:mb-16">
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="section-eyebrow mb-4"
            >
              <Package className="w-3 h-3" /> Our Collections
            </motion.span>
            <h2 className="section-heading mt-4">
              <SplitTextReveal text={c.title || "Shop by Category"} delay={0.05} />
            </h2>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-gray-500 mt-4 max-w-xl mx-auto"
            >
              From premium tees to cozy hoodies — every product made with care, ready for your custom design.
            </motion.p>
          </div>

          <div className="flex gap-4 md:gap-6 overflow-x-auto pb-8 md:pb-0 md:grid md:grid-cols-3 lg:grid-cols-6 snap-x snap-mandatory no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
            {CATEGORIES.filter(cat => {
              if (cat.icon === "tshirt"      && settings.categoryTshirtsEnabled   === false) return false;
              if (cat.icon === "hoodie"      && settings.categoryHoodiesEnabled   === false) return false;
              if (cat.icon === "cap"         && settings.categoryCapsEnabled      === false) return false;
              if (cat.icon === "mug"         && settings.categoryMugsEnabled      === false) return false;
              if (cat.icon === "custom"      && settings.categoryCustomEnabled    === false) return false;
              return true;
            }).map((cat, i) => {
              /* Use crisp mockup photos for category cards — clean on any background */
              const imageMap: Record<string, string> = {
                tshirt:      "/mockups/psd-master-v10/runtime-roles/tshirt/white/front-base.png",
                longsleeve:  "/mockups/psd-master-v10/runtime-roles/longsleeve/white/front-base.png",
                hoodie:      "/mockups/psd-master-v10/runtime-roles/hoodie/white/front-base.png",
                cap:         "/mockups/psd-master-v10/runtime-roles/cap/white/front-base.png",
                mug:         "/mockups/psd-master-v10/runtime-roles/mug/white/front-base.png",
                waterbottle: WATER_BOTTLE_PHOTO_FRONT,
                watertumbler:WATER_BOTTLE_PHOTO_FRONT,
              };

              return (
                <motion.div
                  key={cat.name}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="min-w-[280px] md:min-w-0 snap-center"
                >
                  <Link href={cat.href}
                    className="flex flex-col group h-full rounded-3xl transition-all cursor-pointer border border-gray-100 bg-white overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-2"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-gray-50">
                      {cat.icon === "custom" ? (
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100">
                          <img
                            src="/images/cat-tshirt.png"
                            alt="Design Studio"
                            width={400}
                            height={500}
                            loading={i < 2 ? "eager" : "lazy"}
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-orange-500/15 to-transparent pointer-events-none" />
                          <div className="absolute top-3 right-3 pointer-events-none">
                            <span className="bg-orange-500 text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest shadow-md">
                              ✦ Studio
                            </span>
                          </div>
                        </div>
                      ) : (
                        <img
                          src={imageMap[cat.icon as string] || "/images/product-placeholder.svg"}
                          alt={cat.name}
                          width={400}
                          height={500}
                          loading={i < 2 ? "eager" : "lazy"}
                          decoding="async"
                          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 p-4"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                    
                    <div className="p-6 text-left">
                      <h3 className="font-black text-gray-900 text-xl mb-1">{cat.name}</h3>
                      <p className="text-xs text-gray-500 mb-4 line-clamp-1">{cat.desc}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-primary uppercase tracking-wider"
                          style={{ color: cat.accent }}>
                          {cat.count}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>)
        ,
        /* OFFER BANNER */
        "flash-sale": () => settings.sectionFlashSaleEnabled !== false && (
          <section className="bg-white px-4 pb-16 md:pb-24">
            <div className="container-wide mx-auto md:px-8 lg:px-16">
              <Link href="/products?tab=offers" onPointerMove={trackSurface} onPointerLeave={resetSurface} className="storefront-motion-target lit-surface bento-card relative grid overflow-hidden rounded-[2.25rem] bg-[linear-gradient(120deg,#c2410c,#f97316_60%,#ffb35c)] text-white md:grid-cols-[1.2fr_1fr]">
                <span className="relative z-10 block p-7 sm:p-10 md:p-12">
                  <span className="block font-display text-3xl font-black leading-[1.05] tracking-tight sm:text-5xl">{settings.promoBannerTitle || "Offers on custom clothing"}</span>
                  {settings.promoBannerDiscount && !settings.promoBannerTitle?.toLowerCase().includes(settings.promoBannerDiscount.toLowerCase()) && <span className="mt-2 block font-display text-4xl font-black text-[#2a0f02] sm:text-6xl">{settings.promoBannerDiscount}</span>}
                  <span className="mt-3 block max-w-md text-base font-medium text-white">{settings.promoBannerSubtitle || "See what is reduced today."}</span>
                  <span className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-white px-6 text-sm font-black text-orange-800">{settings.promoBannerCTA || "See the offers"} <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
                </span>
                <span className="relative hidden min-h-[17rem] md:block" aria-hidden="true">
                  {[["draft-hoodie-dhaka-transit", "6%", "-9deg"], ["draft-short-sleeve-t-shirt-sunset-over-bengal", "38%", "5deg"], ["draft-mug-bengal-sun", "68%", "12deg"]].map(([name, left, turn]) => (
                    <img key={name} src={`/product-cards/${name}.webp`} alt="" width={320} height={320} loading="lazy" decoding="async" className="absolute top-1/2 w-[46%] rounded-3xl shadow-2xl" style={{ left, transform: `translateY(-50%) rotate(${turn})` }} />
                  ))}
                </span>
              </Link>
            </div>
          </section>
        ),
        /* FEATURES / WHY CHOOSE US */
        "features": (c) => (<section className="py-20 px-4" style={{ background: 'linear-gradient(180deg, #FFF8F3 0%, #FFF4EC 100%)' }}>
        <div className="container-wide mx-auto px-4 md:px-8 lg:px-16">
          <div className="text-center mb-16">
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="section-eyebrow mb-4"
            >
              <Award className="w-3 h-3" /> Why Trynext?
            </motion.span>
            <h2 className="section-heading mt-4">
              <SplitTextReveal text={c.title || "Built for Bangladesh"} delay={0.04} />
            </h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25 }}
              className="text-gray-500 mt-4 max-w-xl mx-auto"
            >
              Order one piece or five hundred. Real people check your artwork before we print.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15, duration: 0.6 }}
                  whileHover={{ y: -8, boxShadow: `0 20px 60px ${f.color}18` }}
                  className="p-8 rounded-3xl text-center border relative overflow-hidden group"
                  style={{
                    background: 'white',
                    borderColor: `${f.color}20`,
                    boxShadow: `0 4px 24px ${f.color}08`,
                    transition: 'all 0.35s cubic-bezier(0.22,1,0.36,1)',
                  }}
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{ background: `linear-gradient(135deg, ${f.color}05, transparent 60%)` }} />
                  <motion.div
                    whileHover={{ rotate: 8, scale: 1.1 }}
                    transition={{ duration: 0.3 }}
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
                    style={{ background: f.bg, border: `1.5px solid ${f.color}25` }}
                  >
                    <Icon className="w-7 h-7" style={{ color: f.color }} />
                  </motion.div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black mb-4"
                    style={{ background: f.bg, color: f.color }}>
                    {f.badge}
                  </span>
                  <h3 className="text-xl font-black text-gray-900 mb-3">{f.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
        ),
        /* HOW IT WORKS - Animated SVG connector */
        "how-it-works": (c) => (<section className="py-20 px-4 bg-white" ref={howItWorksRef}>
        <div className="max-w-4xl mx-auto px-4 md:px-8 lg:px-16">
          <div className="text-center mb-16">
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="section-eyebrow mb-4"
            >
              <Clock className="w-3 h-3" /> How It Works
            </motion.span>
            <h2 className="section-heading mt-4">
              <SplitTextReveal text={c.title || "Simple as 1-2-3"} delay={0.04} />
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {PROCESS.map((p, i) => {
              const StepIcon = p.icon;
              return (
                <motion.div
                  key={p.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="text-center relative"
                >
                  {i < PROCESS.length - 1 && (
                    <HowItWorksConnector active={howItWorksInView} />
                  )}
                  <motion.div
                    whileHover={{ rotate: 6, scale: 1.08 }}
                    transition={{ duration: 0.3 }}
                    className="relative z-10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg"
                    style={{ background: 'linear-gradient(135deg, #fff4ee, #ffe8d4)', border: '2px solid #fdd5b4' }}
                  >
                    <StepIcon className="w-8 h-8 text-orange-500" />
                    <motion.div
                      animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0, 0.3] }}
                      transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4 }}
                      className="absolute inset-0 rounded-2xl"
                      style={{ border: '2px solid var(--color-primary)' }}
                    />
                  </motion.div>
                  <div className="text-xs font-black text-orange-400 tracking-widest mb-2">STEP {p.step}</div>
                  <h3 className="text-lg font-black text-gray-900 mb-2">{p.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{p.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
        ),
        /* DESIGN STUDIO CTA BANNER */
        "studio-cta": (c) => <LiveMaker title={c.title} />,
        gifts: () => is3D
          ? <ErrorBoundary section="gift hampers" fallback={<GiftStories />}><Suspense fallback={<div className="min-h-[40rem]" />}><GiftRing /></Suspense></ErrorBoundary>
          : <GiftStories />,
        /* KEYWORD LANDING PAGE CARDS - Most Popular Custom Products */
        "popular-products": (c) => <OccasionBento title={c.title} />,
        /* STATS BAR */
        "stats": () => settings.sectionStatsEnabled !== false && (<section className="py-12 bg-gray-50/50">
        <div className="container-wide mx-auto px-4 md:px-8 lg:px-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            {BASE_STATS.map((stat, i) => {
              const liveValue = stat.value;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center"
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${stat.color}10`, color: stat.color }}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div className="text-2xl font-black text-gray-900">
                    <AnimatedCounter target={liveValue} suffix={stat.suffix} />
                  </div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
                    {stat.label}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>)
        ,
        /* TESTIMONIALS */
        "testimonials": (c) => settings.sectionTestimonialsEnabled !== false && testimonials.length > 0 && (<section className="py-20 px-4" style={{ background: 'linear-gradient(180deg, #FAFAFA 0%, #FFF4EC 100%)' }}>
        <div className="container-wide mx-auto px-4 md:px-8 lg:px-16">
          <div className="text-center mb-12">
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="section-eyebrow mb-4"
            >
              <Star className="w-3 h-3" /> Customer Feedback
            </motion.span>
            <h2 className="section-heading mt-4">
              <SplitTextReveal text={c.title || "Feedback From Our Customers"} delay={0.025} />
            </h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-gray-500 mt-4"
            >
              Approved feedback shared by customers who have ordered with Trynext.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(() => {
              const AVATAR_GRADIENTS = [
                'linear-gradient(135deg, #E85D04, #FB8500)',
                'linear-gradient(135deg, #2563eb, #3b82f6)',
                'linear-gradient(135deg, #16a34a, #22c55e)',
                'linear-gradient(135deg, #9333ea, #a855f7)',
              ];
              return testimonials.map((t, i) => (
                <motion.div
                  key={t.name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -6 }}
                  className="p-6 rounded-2xl bg-white border border-gray-100 relative overflow-hidden group cursor-default"
                  style={{
                    boxShadow: '0 2px 16px rgba(0,0,0,0.05)',
                    transition: 'all 0.35s cubic-bezier(0.22,1,0.36,1)',
                  }}
                >
                  {/* Top gradient accent on hover */}
                  <div className="absolute top-0 left-0 w-full h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length] }} />

                  {/* Quote mark */}
                  <div className="absolute top-4 right-5 text-5xl font-black text-gray-100 leading-none select-none" aria-hidden="true">"</div>

                  {t.stars !== null && (
                    <div className="flex mb-3" aria-label={`${t.stars} out of 5 stars`}>
                      {Array.from({ length: t.stars }).map((_, j) => (
                        <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  )}
                  <p className="text-sm text-gray-600 leading-relaxed mb-5 relative">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-white text-sm shrink-0"
                      style={{ background: AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length] }}>
                      {t.name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                        {t.name}
                      </p>
                      <p className="text-xs text-gray-400">{t.role}{t.location ? ` · ${t.location}` : ''}</p>
                    </div>
                  </div>
                </motion.div>
              ));
            })()}
          </div>
        </div>
      </section>)
        ,
        /* TRUST BADGES */
        "trust-badges": () => (<section className="py-12 px-4 bg-white border-y border-gray-100">
        <div className="container-wide">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { iconKey: settings.trustBadge1Icon || "shield", title: settings.trustBadge1Title || "100% Secure Payments", desc: settings.trustBadge1Desc || `${joinNames(wallets)}, 25% advance`, color: "#16a34a", bg: "#f0fdf4" },
              { iconKey: settings.trustBadge2Icon || "truck", title: settings.trustBadge2Title || "Nationwide Delivery", desc: settings.trustBadge2Desc || "All 64 districts of Bangladesh", color: "#2563eb", bg: "#eff6ff" },
              { iconKey: settings.trustBadge3Icon || "award", title: settings.trustBadge3Title || "Quality Guarantee", desc: settings.trustBadge3Desc || "Cotton tees, 320 & 340 GSM hoodies", color: 'var(--color-primary)', bg: "#fff4ee" },
              { iconKey: settings.trustBadge4Icon || "layers", title: settings.trustBadge4Title || "Design Studio Ready", desc: settings.trustBadge4Desc || "Preview artwork before checkout", color: "#9333ea", bg: "#fdf4ff" },
            ].map(({ iconKey, title, desc, color, bg }, i) => {
              const iconMap: Record<string, React.ElementType> = {
                shield: ShieldCheck, truck: Truck, award: Award,
                users: Users, star: Star, check: Check, package: Package,
              };
              const Icon = iconMap[iconKey] ?? ShieldCheck;
              return (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="flex items-center gap-3 p-4 rounded-2xl"
                style={{ background: bg }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${color}15` }}>
                  {React.createElement(Icon as React.ComponentType<{ className?: string; style?: React.CSSProperties }>, { className: "w-5 h-5", style: { color } })}
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm leading-tight">{title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </div>
              </motion.div>
            );
            })}
          </div>
        </div>
      </section>
        ),
        blog: (c) => <HomeGuides title={c.title} />,
        /* Recently Viewed + Instagram */
        "recently-viewed": () => (
          <>
            <RecentlyViewed />
            <ConnectWithUs />
          </>
        ),
        /* CTA SECTION - Glowing animated border */
        cta: () => (<section className="py-24 px-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #1C1917 0%, #292524 100%)' }}>
        {/* Animated glow rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            animate={{ scale: [1, 1.4, 1], opacity: [0.12, 0.24, 0.12] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="w-96 h-96 rounded-full"
            style={{ background: 'radial-gradient(circle, var(--color-primary), transparent)', filter: 'blur(60px)' }}
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl mx-auto text-center relative z-10"
        >
          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold mb-8"
            style={{ background: 'var(--color-primary-light)', color: 'var(--color-primary)', border: '1px solid var(--color-primary-medium)' }}>
            <Palette className="w-4 h-4" /> Custom Order
          </span>
          <h2 className="font-display font-black text-white leading-tight mb-6"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', letterSpacing: '-0.03em' }}>
            Have a design in mind?<br />
            <span style={{ color: 'var(--color-primary)' }}>Let's make it real.</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-lg mx-auto mb-12 leading-relaxed">
            Share your idea — we handle design, print and delivery. 100% unique, 100% yours.
            Starting from just <strong className="text-white">৳499</strong>.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <MagneticButton
              href="/design-studio"
              onMouseEnter={prefetchDesignStudio}
              onTouchStart={prefetchDesignStudio}
              className="inline-flex items-center justify-center gap-2.5 px-10 py-5 rounded-2xl font-bold text-white text-lg shimmer-btn"
              style={{
                background: 'linear-gradient(135deg, var(--color-primary), #FB8500)',
                boxShadow: '0 8px 32px var(--color-primary-medium)',
              }}
            >
              Start Designing <ArrowRight className="w-5 h-5" />
            </MagneticButton>
            <Link
              href="/track"
              className="inline-flex items-center justify-center gap-2.5 px-10 py-5 rounded-2xl font-bold text-white text-lg transition-all hover:bg-white/10"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.12)' }}
            >
              Track Your Order
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 mt-12 text-sm font-semibold text-gray-500">
            {["Free shipping above ৳1,500", "Design support", "Artwork preview before checkout"].map(t => (
              <span key={t} className="flex items-center gap-2">
                <Check className="w-4 h-4 text-orange-500" /> {t}
              </span>
            ))}
          </div>
        </motion.div>
      </section>
        ),
      })}

      <Footer />
    </div>
  );
}
