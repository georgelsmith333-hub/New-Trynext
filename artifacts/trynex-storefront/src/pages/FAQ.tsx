import { GeneralOnly, PageIntro } from "@/themes/PageIntro";
import { waNumber } from "@/lib/whatsapp";
import { joinNames, useAcceptedWallets } from "@/lib/paymentNames";
import { formatPrice } from "@/lib/utils";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { FACTS } from "@/content/businessFacts";
import { useSiteSettings } from "@/context/SiteSettingsContext";

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

/** {wallets}, {walletsOr}, {freeFrom} and {fee} are filled from Admin > Settings. */
const FAQ_TEXT: FAQItem[] = [
  {
    category: "Shipping & Delivery",
    question: "How long does delivery take?",
    answer: `${FACTS.delivery} ${FACTS.hurry}`,
  },
  {
    category: "Shipping & Delivery",
    question: "Is there free shipping?",
    answer: "Yes! Orders of {freeFrom} or more ship free. Smaller orders have a flat {fee} delivery fee anywhere in Bangladesh.",
  },
  {
    category: "Shipping & Delivery",
    question: "Do you deliver outside Bangladesh?",
    answer: "Currently we only deliver within Bangladesh. International shipping is planned for a future phase.",
  },
  {
    category: "Shipping & Delivery",
    question: "How can I track my order?",
    answer: "You can track your order on our Track Order page using your order number and phone number. You'll also receive WhatsApp updates when your order ships.",
  },
  {
    category: "Returns & Refunds",
    question: "What is your return policy?",
    answer: `We take back faulty, damaged or wrong items. ${FACTS.returnWindow} Custom-printed items can only be returned if there is a production fault. Please message us on WhatsApp before you send anything back.`,
  },
  {
    category: "Returns & Refunds",
    question: "How do I get a refund?",
    answer: "Refunds are processed within 3–5 business days after we receive and inspect the returned item. Refunds go back to the {walletsOr} account you paid from.",
  },
  {
    category: "Returns & Refunds",
    question: "What if my order arrives damaged?",
    answer: "We're so sorry if this happens. Please photograph the item and message us on WhatsApp as soon as you open the parcel, and within 3–4 days at the latest. We'll send a replacement or issue a full refund.",
  },
  {
    category: "Sizing & Products",
    question: "How do I choose the right size?",
    answer: "Each product page has a detailed size chart showing chest, length, and shoulder measurements in both CM and inches. For custom orders, you can also provide your exact measurements.",
  },
  {
    category: "Sizing & Products",
    question: "What fabric quality do you use?",
    answer: `Our T-shirts are ${FACTS.tshirtFabric}. Hoodies are available in ${FACTS.hoodieFabric}. Tell us your preference when you order and we will confirm it for your size and colour.`,
  },
  {
    category: "Sizing & Products",
    question: "What printing method do you use?",
    answer: FACTS.printAnswer,
  },
  {
    category: "Custom Orders",
    question: "Can I order with my own design?",
    answer: "Absolutely! Use our Design Studio to upload your artwork, add text, choose colors, and preview exactly how your design will look. You can also send us your design via WhatsApp.",
  },
  {
    category: "Custom Orders",
    question: "What file formats do you accept for custom designs?",
    answer: "The Design Studio takes PNG, JPG and WebP files up to 10MB. Send PDF, SVG, AI or PSD files to us on WhatsApp and we will prepare them. A large PNG with a clear background prints best.",
  },
  {
    category: "Custom Orders",
    question: "Do you handle bulk corporate orders?",
    answer: `Yes, for offices, factories, schools, reunions and events. ${FACTS.minimum} ${FACTS.corporateTime} Start with our bulk order planner at trynext.shop/bulk-orders.`,
  },
  {
    category: "Payments",
    question: "What payment methods do you accept?",
    answer: "We accept {wallets}. A 25% advance payment is required to confirm your order, with the remaining 75% collected on delivery.",
  },
  {
    category: "Payments",
    question: "Can I pay on delivery?",
    answer: "We require a 25% advance payment via {walletsOr} to confirm your order. The remaining 75% is collected on delivery.",
  },
  {
    category: "Payments",
    question: "Is my payment information secure?",
    answer: "We never store your mobile banking credentials. All payments are processed directly through the official {wallets} apps using Send Money. Your financial data stays safe.",
  },
  {
    category: "Account & Orders",
    question: "Do I need an account to order?",
    answer: "No, you can order as a guest using just your phone number. An account keeps your order history, messages and saved designs in one place.",
  },
  {
    category: "Account & Orders",
    question: "Can I modify or cancel my order?",
    answer: "You can cancel or modify within 2 hours of placing your order. After that, production begins and changes may not be possible. Contact us immediately via WhatsApp if you need to make changes.",
  },
];

const categories = [...new Set(FAQ_TEXT.map((f) => f.category))];

function FAQAccordion({ item, index }: { item: FAQItem; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="border border-gray-200 rounded-2xl overflow-hidden"
    >
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left bg-white hover:bg-orange-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-inset"
      >
        <span className="font-semibold text-gray-900 text-sm sm:text-base">{item.question}</span>
        <ChevronDown
          className={`w-5 h-5 text-orange-500 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 text-gray-600 text-sm leading-relaxed border-t border-gray-100 pt-4 bg-orange-50/30">
              {item.answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const settings = useSiteSettings();
  const wallets = useAcceptedWallets();
  const fill: Record<string, string> = {
    wallets: joinNames(wallets),
    walletsOr: joinNames(wallets, "or"),
    freeFrom: formatPrice(settings.freeShippingThreshold || 1500),
    fee: formatPrice(settings.shippingCost || 100),
  };
  const faqs = FAQ_TEXT.map((item) => ({ ...item, answer: item.answer.replace(/\{(\w+)\}/g, (whole, key: string) => fill[key] ?? whole) }));
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", "name": f.question, "acceptedAnswer": { "@type": "Answer", "text": f.answer } })),
  };
  const waNum = waNumber(settings.whatsappNumber, settings.phone);

  const filtered = activeCategory
    ? faqs.filter((f) => f.category === activeCategory)
    : faqs;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SEOHead
        title="FAQ — Frequently Asked Questions"
        description="Answers to common questions about shipping, returns, custom orders, sizing, and payments at Trynext Lifestyle Bangladesh."
        canonical="/faq"
        keywords="trynext faq, shipping bangladesh faq, custom apparel questions, return policy bd"
        jsonLd={faqSchema}
      />
      <Navbar />

      <main className="flex-1 pt-header">
        <PageIntro stage="mug" slim title="Questions, answered" text={<>Cannot find yours? {waNum ? <a href={`https://wa.me/${waNum}`} target="_blank" rel="noopener noreferrer">Chat with us on WhatsApp</a> : <a href="/contact">Contact us</a>}</>} />
        <GeneralOnly><div
          className="py-16 px-4 text-center"
          style={{ background: "linear-gradient(135deg, #fff8f5 0%, #fff 100%)" }}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto"
          >
            <span className="inline-block text-xs font-black uppercase tracking-[0.2em] text-orange-500 mb-3">
              Help Center
            </span>
            <h1 className="text-4xl md:text-5xl font-black font-display text-gray-900 mb-4">
              Frequently Asked<br />
              <span style={{ color: "#E85D04" }}>Questions</span>
            </h1>
            <p className="text-gray-500 text-lg max-w-lg mx-auto">
              Everything you need to know about Trynext. Can't find the answer?{" "}
              {waNum ? (
                <a
                  href={`https://wa.me/${waNum}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-orange-500 font-bold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded"
                >
                  Chat with us on WhatsApp
                </a>
              ) : (
                <a href="/contact" className="text-orange-500 font-bold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded">
                  Contact our support team
                </a>
              )}
            </p>
          </motion.div>
        </div></GeneralOnly>

        <div className="max-w-3xl mx-auto px-4 pb-20">
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            <button
              onClick={() => setActiveCategory(null)}
              aria-pressed={activeCategory === null}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                activeCategory === null
                  ? "bg-orange-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-orange-50 hover:text-orange-600"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat === activeCategory ? null : cat)}
                aria-pressed={activeCategory === cat}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                  activeCategory === cat
                    ? "bg-orange-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filtered.map((item, i) => (
              <FAQAccordion key={item.question} item={item} index={i} />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-12 p-8 rounded-3xl text-center"
            style={{ background: "linear-gradient(135deg, #fff8f5, #fff0e8)" }}
          >
            <MessageCircle className="w-10 h-10 text-orange-500 mx-auto mb-3" aria-hidden="true" />
            <h3 className="font-black text-gray-900 text-xl mb-2">Still have questions?</h3>
            <p className="text-gray-500 mb-5">{waNum ? "Our team replies within minutes on WhatsApp" : "Our support team is ready to help."}</p>
            {waNum ? (
              <a
                href={`https://wa.me/${waNum}?text=Hi%2C%20I%20have%20a%20question%20about%20Trynext`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-white font-black text-sm shadow-lg transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                style={{ background: "#25D366", boxShadow: "0 6px 24px rgba(37,211,102,0.35)" }}
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" /> Chat on WhatsApp
              </a>
            ) : (
              <a href="/contact" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-white font-black text-sm bg-orange-500 hover:bg-orange-600 transition-colors">
                Contact support
              </a>
            )}
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
