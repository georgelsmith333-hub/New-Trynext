/* ════════════════════════════════════════════════════════════════════
   Keyword Landing Page Configs
   Each entry maps a URL slug to its SEO content, product filter,
   and FAQ items — all targeting high-volume Bangladesh search terms.
════════════════════════════════════════════════════════════════════ */

import { FACTS } from "../content/businessFacts";

export interface LandingFAQ {
  q: string;
  a: string;
}

export interface LandingPageConfig {
  slug: string;
  h1: string;
  seoTitle: string;
  description: string;
  keywords: string;
  intro: string;
  heroTag: string;
  categoryFilter?: string;
  tagFilter?: string;
  searchFilter?: string;
  faqs: LandingFAQ[];
  ctaLabel: string;
  ctaHref: string;
  relatedPages: { label: string; href: string }[];
}

export const LANDING_PAGES: Record<string, LandingPageConfig> = {
  "custom-tshirt-bangladesh": {
    slug: "custom-tshirt-bangladesh",
    h1: "Custom T-Shirt Bangladesh",
    seoTitle: "Custom T-Shirt Bangladesh — Design Your Own Tee | Trynext Lifestyle",
    description:
      "Design your own custom t-shirt in Bangladesh. Premium cotton, unlimited color & print options. Fast delivery to Dhaka & all 64 districts. Pay via bKash or Nagad — just 25% in advance.",
    keywords:
      "custom t-shirt bangladesh, কাস্টম টি-শার্ট বাংলাদেশ, custom tshirt dhaka, personalized tshirt bd, custom print tshirt bangladesh, design your own tshirt bangladesh, oversized tshirt bangladesh, bulk tshirt printing dhaka",
    heroTag: "Custom T-Shirts, Made for You",
    intro:
      "Looking for a custom t-shirt in Bangladesh? Trynext Lifestyle lets you design exactly what you want — your name, your artwork, your team logo, or any photo — printed on 100% cotton tees, with a cotton-polyester blend also available. Whether you need 1 piece for a birthday gift or 500 pieces for a corporate event, we deliver to every corner of Bangladesh.",
    tagFilter: "t-shirt",
    faqs: [
      {
        q: "What is the minimum order for custom t-shirts in Bangladesh?",
        a: "Trynext has no minimum order — you can order as few as 1 custom t-shirt. You get 15% off from 20 pieces, and up to 25% can be agreed from 100.",
      },
      {
        q: "How long does custom t-shirt delivery take in Bangladesh?",
        a: `${FACTS.delivery} ${FACTS.hurry}`,
      },
      {
        q: "What printing method do you use for custom t-shirts?",
        a: FACTS.printAnswer,
      },
      {
        q: "Can I print my own design or photo on a t-shirt?",
        a: "Yes. Upload your design in our Design Studio, or send us your artwork on WhatsApp. We accept JPG, PNG, PDF, and AI files.",
      },
      {
        q: "What sizes are available for custom t-shirts?",
        a: "We offer XS to 5XL including oversized fits. Check our size guide at trynext.shop/size-guide for detailed measurements.",
      },
      {
        q: "How much does a custom t-shirt cost in Bangladesh?",
        a: "Custom t-shirts at Trynext start from ৳499. Price depends on design complexity, quantity, and fabric type. Visit our shop to see current pricing.",
      },
    ],
    ctaLabel: "Shop Custom T-Shirts",
    ctaHref: "/products?category=t-shirts",
    relatedPages: [
      { label: "Custom Hoodie Bangladesh", href: "/custom-hoodie-bangladesh" },
      { label: "Custom Mugs Bangladesh", href: "/custom-mugs-bangladesh" },
      { label: "Custom Gift Bangladesh", href: "/custom-gift-bangladesh" },
      { label: "Design Studio", href: "/design-studio" },
    ],
  },

  "custom-hoodie-bangladesh": {
    slug: "custom-hoodie-bangladesh",
    h1: "Custom Hoodie Bangladesh",
    seoTitle: "Custom Hoodie Bangladesh — Premium Oversized Hoodies | Trynext",
    description:
      "Premium custom hoodies in Bangladesh. Oversized fits in 320 or 340 GSM fleece. Name, logo, or photo printing. Delivery to all 64 districts. Pay via bKash or Nagad — just 25% in advance.",
    keywords:
      "custom hoodie bangladesh, কাস্টম হুডি বাংলাদেশ, oversized hoodie bangladesh, custom printed hoodie dhaka, couple hoodie bangladesh, corporate hoodie bangladesh, bulk hoodie printing bd",
    heroTag: "Premium Custom Hoodies — Delivered Across Bangladesh",
    intro:
      "Trynext Lifestyle makes custom hoodies in Bangladesh. Choose 320 GSM or heavier 340 GSM fleece, then personalize it with your design, name, couple print, or brand logo. Perfect for team uniforms, corporate gifting, or as a statement fashion piece.",
    tagFilter: "hoodie",
    faqs: [
      {
        q: "What GSM is your custom hoodie in Bangladesh?",
        a: "Both 320 GSM and 340 GSM fleece are available. 320 GSM is easier to layer, 340 GSM is heavier and warmer. Tell us which one you prefer when you order.",
      },
      {
        q: "Can I get matching couple hoodies in Bangladesh?",
        a: "Absolutely. Couple hoodies are one of our most popular items. You can mix sizes and print complementing designs on each piece.",
      },
      {
        q: "Do you offer bulk corporate hoodie printing in Bangladesh?",
        a: "Yes. We offer bulk custom hoodies for companies, universities, and event teams. There is no minimum order, and you get 15% off from 20 pieces. Plan it in our bulk order planner or message us on WhatsApp.",
      },
      {
        q: "How is a custom hoodie priced in Bangladesh?",
        a: "Custom hoodies at Trynext start from ৳1,299. Pricing includes the hoodie and custom printing. No hidden charges.",
      },
      {
        q: "What printing styles are available for hoodies?",
        a: FACTS.printAnswer,
      },
    ],
    ctaLabel: "Shop Custom Hoodies",
    ctaHref: "/products?category=hoodies",
    relatedPages: [
      { label: "Custom T-Shirt Bangladesh", href: "/custom-tshirt-bangladesh" },
      { label: "Bulk Orders", href: "/bulk-orders" },
      { label: "Corporate Gift Dhaka", href: "/corporate-gift-dhaka" },
      { label: "Custom Gift Bangladesh", href: "/custom-gift-bangladesh" },
      { label: "Design Studio", href: "/design-studio" },
    ],
  },

  "custom-gift-bangladesh": {
    slug: "custom-gift-bangladesh",
    h1: "Custom Gift Bangladesh",
    seoTitle: "Custom Gift Bangladesh — Personalized Gifts Delivered | Trynext",
    description:
      "Personalized gifts in Bangladesh. Custom t-shirts, mugs, hoodies, caps & hampers. Photo and name printing. Delivery to Dhaka & all 64 districts.",
    keywords:
      "custom gift bangladesh, কাস্টম গিফট বাংলাদেশ, personalized gift dhaka, customized gift bd, custom photo gift bangladesh, unique gift idea bangladesh, gift shop dhaka, birthday gift bangladesh, anniversary gift bd",
    heroTag: "Personalized Gifts, Made to Order",
    intro:
      "Give a gift that can't be found in any store. Trynext Lifestyle creates personalized gifts in Bangladesh — from photo mugs and custom t-shirts to premium gift hampers — each made uniquely for the person you care about. Whether it's a birthday, anniversary, graduation, or Eid gift, we make it special.",
    tagFilter: "gift",
    faqs: [
      {
        q: "What kinds of custom gifts does Trynext make in Bangladesh?",
        a: "We make custom t-shirts, hoodies, mugs, caps, water bottles, and curated gift hampers — all with your chosen photo, name, message, or artwork.",
      },
      {
        q: "Can I order a last-minute gift?",
        a: FACTS.hurry,
      },
      {
        q: "Is there a gift wrapping option?",
        a: "Yes. We offer premium gift box packaging with ribbon and a personalised message card. Select this at checkout or mention it on WhatsApp.",
      },
      {
        q: "What is the minimum budget for a custom gift from Trynext?",
        a: "Custom gifts start from ৳399 for a printed mug. Hamper packages start from ৳1,499.",
      },
      {
        q: "Do you ship custom gifts outside Dhaka?",
        a: "Yes — we ship to all 64 districts of Bangladesh by courier. Standard delivery takes 3–5 days.",
      },
    ],
    ctaLabel: "Shop Custom Gifts",
    ctaHref: "/products",
    relatedPages: [
      { label: "Birthday Gift Bangladesh", href: "/birthday-gift-bangladesh" },
      { label: "Custom T-Shirt Bangladesh", href: "/custom-tshirt-bangladesh" },
      { label: "Corporate Gift Dhaka", href: "/corporate-gift-dhaka" },
      { label: "Gift Hampers", href: "/hampers" },
    ],
  },

  "corporate-gift-dhaka": {
    slug: "corporate-gift-dhaka",
    h1: "Corporate Gift Dhaka",
    seoTitle: "Corporate Gift Dhaka — Bulk Branded Gifts for Companies | Trynext",
    description:
      "Corporate gifts and staff wear in Dhaka & across Bangladesh. Branded t-shirts, mugs, hoodies and caps with your logo. From 1 piece to bulk, with a tax invoice.",
    keywords:
      "corporate gift dhaka, corporate gift bangladesh, branded gift dhaka, bulk custom gift dhaka, company gift bangladesh, employee gift dhaka, promotional gift bangladesh, bulk tshirt printing dhaka, corporate hamper bangladesh",
    heroTag: "Corporate Gifting Made Simple — Bulk Orders Across Bangladesh",
    intro:
      "Impress your clients and motivate your team with premium branded corporate gifts from Trynext Lifestyle. We specialize in bulk corporate orders — branded t-shirts, mugs, hoodies, caps, and hampers — with your company logo, event theme, or personalized message. Tax invoice provided for all corporate orders.",
    searchFilter: "corporate",
    faqs: [
      {
        q: "What is the minimum order for corporate gifts in Bangladesh?",
        a: "There is no minimum. You can order 1 piece as a sample, or hundreds for an office, factory or event. You get 15% off from 20 pieces, and up to 25% can be agreed from 100.",
      },
      {
        q: "Do you provide tax invoices for corporate gift orders?",
        a: "Yes. We issue VAT-inclusive tax invoices for all corporate orders. This is perfect for companies needing expense documentation.",
      },
      {
        q: "Can you print our company logo on t-shirts and mugs?",
        a: "Absolutely. Send us your brand assets (logo, colors, slogan) and we'll create mockups for your approval before production begins.",
      },
      {
        q: "How quickly can corporate gift orders be fulfilled?",
        a: `${FACTS.corporateTime} We deliver anywhere in Bangladesh.`,
      },
      {
        q: "What are the payment options for corporate bulk orders?",
        a: "We accept bank transfer, bKash business, Nagad, and cash. A 30% advance is required for new corporate clients, with balance on delivery.",
      },
    ],
    ctaLabel: "Plan a Corporate Order",
    ctaHref: "/bulk-orders",
    relatedPages: [
      { label: "Custom Gift Bangladesh", href: "/custom-gift-bangladesh" },
      { label: "Custom Hoodie Bangladesh", href: "/custom-hoodie-bangladesh" },
      { label: "Custom T-Shirt Bangladesh", href: "/custom-tshirt-bangladesh" },
      { label: "Gift Hampers", href: "/hampers" },
    ],
  },

  "birthday-gift-bangladesh": {
    slug: "birthday-gift-bangladesh",
    h1: "Birthday Gift Bangladesh",
    seoTitle: "Birthday Gift Bangladesh — Unique Personalized Birthday Gifts | Trynext",
    description:
      "Birthday gift ideas in Bangladesh. Personalized t-shirts, mugs, hoodies, hampers with name & photo. Delivery to Dhaka & all 64 districts.",
    keywords:
      "birthday gift bangladesh, জন্মদিনের উপহার বাংলাদেশ, birthday gift dhaka, unique birthday gift bd, personalized birthday gift bangladesh, birthday hamper dhaka, birthday surprise dhaka, custom birthday tshirt bangladesh",
    heroTag: "Make Their Birthday Unforgettable",
    intro:
      "Still searching for a birthday gift that's truly special? Trynext Lifestyle creates personalized birthday gifts in Bangladesh that feel like they were made just for them — because they were. From custom photo t-shirts and printed mugs to curated premium hampers, every gift arrives beautifully packaged and ready to surprise.",
    tagFilter: "birthday",
    faqs: [
      {
        q: "What are the best birthday gift ideas in Bangladesh?",
        a: "The most memorable birthday gifts are personalized: a custom photo t-shirt, a mug with their name and a special message, a couple hoodie set, or a curated gift hamper with their favourite items.",
      },
      {
        q: "Can I get a birthday gift quickly?",
        a: FACTS.hurry,
      },
      {
        q: "Do you provide gift wrapping for birthday gifts?",
        a: "Yes — our premium gift box with ribbon and personalized card is available at checkout. You can also add a handwritten note.",
      },
      {
        q: "Can I add a photo to a birthday gift?",
        a: "Absolutely. Upload your photo to our Design Studio or WhatsApp it to us. We print photos on t-shirts, hoodies, mugs and caps.",
      },
      {
        q: "What is the price range for birthday gifts at Trynext?",
        a: "Birthday gifts start from ৳399 for a custom mug, and gift hampers start from ৳1,499. Something for every budget.",
      },
    ],
    ctaLabel: "Shop Birthday Gifts",
    ctaHref: "/products",
    relatedPages: [
      { label: "Custom Gift Bangladesh", href: "/custom-gift-bangladesh" },
      { label: "Custom Mugs Bangladesh", href: "/custom-mugs-bangladesh" },
      { label: "Gift Hampers", href: "/hampers" },
      { label: "Corporate Gift Dhaka", href: "/corporate-gift-dhaka" },
    ],
  },

  "custom-cap-bangladesh": {
    slug: "custom-cap-bangladesh",
    h1: "Custom Cap Bangladesh",
    seoTitle: "Custom Cap Bangladesh — Personalized Caps with Name & Logo | Trynext Lifestyle",
    description:
      "Custom caps in Bangladesh with your name, logo or design. Gifts, team and brand caps. Fast delivery to Dhaka & all 64 districts. Pay via bKash or Nagad, or 25% in advance with the rest on delivery.",
    keywords:
      "custom cap bangladesh, কাস্টম ক্যাপ বাংলাদেশ, personalized cap dhaka, custom logo cap bd, branded cap bangladesh, team cap bangladesh",
    heroTag: "Caps Made With Your Design",
    intro:
      "Looking for a custom cap in Bangladesh? Trynext Lifestyle prints caps with your name, logo or artwork, for gifts, teams, events and brands. Pick a cap, add your design in the Design Studio, and we deliver across all 64 districts.",
    searchFilter: "cap",
    tagFilter: "cap",
    faqs: [
      {
        q: "Can I order just one custom cap?",
        a: "Yes. There is no minimum order, so you can order a single custom cap. For bulk orders for a team or company, message us on WhatsApp for a quote.",
      },
      {
        q: "Can I put my logo or name on a cap?",
        a: "Yes. Upload your logo or artwork in our Design Studio, or send it to us on WhatsApp. We accept JPG, PNG, PDF and AI files.",
      },
      {
        q: "How long does custom cap delivery take in Bangladesh?",
        a: `${FACTS.delivery} ${FACTS.hurry}`,
      },
      {
        q: "Which payment methods do you accept for caps?",
        a: "You can pay with bKash, Nagad or cash on delivery. Cash on delivery orders need a 25% advance to confirm the order.",
      },
      {
        q: "Are custom caps good for corporate gifts?",
        a: "Yes. Branded caps work well for staff, events and promotions. See our corporate gift page for bulk options and tax invoices.",
      },
    ],
    ctaLabel: "Shop Custom Caps",
    ctaHref: "/products",
    relatedPages: [
      { label: "Custom T-Shirt Bangladesh", href: "/custom-tshirt-bangladesh" },
      { label: "Custom Hoodie Bangladesh", href: "/custom-hoodie-bangladesh" },
      { label: "Corporate Gift Dhaka", href: "/corporate-gift-dhaka" },
      { label: "Design Studio", href: "/design-studio" },
    ],
  },

  "custom-long-sleeve-bangladesh": {
    slug: "custom-long-sleeve-bangladesh",
    h1: "Custom Long Sleeve T-Shirt Bangladesh",
    seoTitle: "Custom Long Sleeve T-Shirt Bangladesh — Design Your Own | Trynext Lifestyle",
    description:
      "Custom long sleeve t-shirts in Bangladesh with your name, photo or design. No minimum order. Fast delivery to Dhaka & all 64 districts. Pay via bKash or Nagad, or 25% in advance with the rest on delivery.",
    keywords:
      "custom long sleeve bangladesh, কাস্টম ফুল স্লিভ টি-শার্ট, long sleeve t-shirt bd, personalized full sleeve tshirt dhaka, custom full sleeve bangladesh",
    heroTag: "Long Sleeve Tees, Your Design",
    intro:
      "Want a custom long sleeve t-shirt in Bangladesh? Trynext Lifestyle prints your name, photo or artwork on long sleeve tees for winter, teams and gifts. Design it in the Design Studio and we deliver across all 64 districts.",
    searchFilter: "long sleeve",
    tagFilter: "long",
    faqs: [
      {
        q: "Is there a minimum order for custom long sleeve t-shirts?",
        a: "No. You can order a single long sleeve tee. For bulk or team orders, message us on WhatsApp for a quote.",
      },
      {
        q: "Can I print my own design or photo on a long sleeve t-shirt?",
        a: "Yes. Upload your design in our Design Studio, or send us your artwork on WhatsApp. We accept JPG, PNG, PDF and AI files.",
      },
      {
        q: "How long does delivery take?",
        a: `${FACTS.delivery} ${FACTS.hurry}`,
      },
      {
        q: "Which payment methods can I use?",
        a: "You can pay with bKash, Nagad or cash on delivery. Cash on delivery orders need a 25% advance to confirm the order.",
      },
      {
        q: "How do I choose the right size?",
        a: "Check our size guide before ordering. If you are between sizes, message us on WhatsApp and we will help you pick.",
      },
    ],
    ctaLabel: "Shop Long Sleeve Tees",
    ctaHref: "/products",
    relatedPages: [
      { label: "Custom T-Shirt Bangladesh", href: "/custom-tshirt-bangladesh" },
      { label: "Custom Hoodie Bangladesh", href: "/custom-hoodie-bangladesh" },
      { label: "Size Guide", href: "/size-guide" },
      { label: "Design Studio", href: "/design-studio" },
    ],
  },
};

LANDING_PAGES["reunion-tshirt-bangladesh"] = {
  slug: "reunion-tshirt-bangladesh",
  h1: "Reunion T-Shirts and Long Sleeves in Bangladesh",
  seoTitle: "Reunion T-Shirt Bangladesh — School, College & Batch T-Shirts | Trynext Lifestyle",
  description:
    "Custom reunion T-shirts, long sleeves and hoodies for school, college and university batches in Bangladesh. Names on every piece, no minimum order, delivery to all 64 districts.",
  keywords:
    "reunion t-shirt bangladesh, রিইউনিয়ন টি-শার্ট, school reunion tshirt, college reunion t shirt, batch t-shirt bangladesh, long sleeve reunion shirt, ssc batch tshirt, hsc batch tshirt",
  heroTag: "School · College · University · Batch",
  intro:
    "Make one design for the whole batch. We print reunion T-shirts, long sleeves, hoodies and caps with your batch year, artwork and each person's name. Order 1 piece or several hundred, and we deliver to every district in Bangladesh.",
  categoryFilter: "long-sleeve-shirts",
  faqs: [
    { q: "How many reunion T-shirts do we need to order?", a: `${FACTS.minimum} You get 15% off from 20 pieces, and up to 25% can be agreed from 100.` },
    { q: "Can each T-shirt have a different name?", a: "Yes. Send one list with each person's size and print name. We print exactly what is on the list, so please check the spelling." },
    { q: "How long does a reunion order take?", a: FACTS.corporateTime },
    { q: "Do you print long sleeves and hoodies for winter reunions?", a: "Yes. Long sleeves suit most winter programmes, and hoodies come in 320 GSM and 340 GSM fleece." },
    { q: "Which printing method do you use?", a: FACTS.printAnswer },
    { q: "Can you help us with the design?", a: "Yes. Send a sketch, a photo or just the idea on WhatsApp. We will help you prepare artwork that prints well." },
  ],
  ctaLabel: "Plan a Reunion Order",
  ctaHref: "/bulk-orders?for=reunion",
  relatedPages: [
    { label: "Reunion Planning Guide", href: "/blog/reunion-tshirt-guide-school-college-bangladesh" },
    { label: "Batch Design Ideas", href: "/blog/ssc-hsc-batch-tshirt-design-ideas" },
    { label: "রিইউনিয়ন গাইড (বাংলা)", href: "/blog/reunion-tshirt-bangla-guide" },
    { label: "Custom Long Sleeve", href: "/custom-long-sleeve-bangladesh" },
  ],
};

export function getLandingPage(slug: string): LandingPageConfig | undefined {
  return LANDING_PAGES[slug];
}
