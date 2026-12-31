// Mixed gift hampers put together to order. Flowers, cakes and imported
// chocolate change price through the year, so each one is quoted for the
// customer's date. `price` (taka) is a starting price set on 2026-12-30 from what
// Dhaka gift shops ask for similar sets. The owner changes it in Admin.

export const HAMPER_MOODS = [
  { id: "love", label: "Love" },
  { id: "birthday", label: "Birthday" },
  { id: "family", label: "Family" },
  { id: "festive", label: "Eid and festivals" },
  { id: "care", label: "Care and thanks" },
  { id: "milestone", label: "Milestones" },
] as const;

export type HamperMood = (typeof HAMPER_MOODS)[number]["id"];

/** Pictures the illustration can draw. */
export type HamperPiece = "roses" | "tulips" | "sunflowers" | "mixedflowers" | "balloons" | "heartballoons" | "goldchoc" | "chocbar" | "teddy" | "mug" | "tshirt" | "cake" | "candle" | "skincare" | "perfume" | "card" | "frame" | "book" | "dates" | "tea" | "cap" | "fruit" | "snacks" | "baby";

export interface HamperIdea {
  slug: string;
  name: string;
  nameBn: string;
  mood: HamperMood;
  line: string;
  items: string[];
  art: HamperPiece[];
  base: "box" | "basket" | "bouquet";
  colors: [string, string];
  price?: number;
  oldPrice?: number;
  imageUrl?: string;
  soldOut?: boolean;
}

export const HAMPER_IDEAS: HamperIdea[] = [
  { slug: "rose-and-gold", name: "Rose & Gold Bouquet", nameBn: "গোলাপ ও চকলেট তোড়া", mood: "love", line: "Red roses with gold-wrapped chocolates tucked between the stems.", items: ["Fresh red roses", "Gold-foil hazelnut chocolates", "Wrapped bouquet with ribbon", "Handwritten card"], art: ["roses", "goldchoc", "card"], base: "bouquet", colors: ["#8E1B2D", "#F4C9A8"], price: 2500, imageUrl: "/images/hampers/rose-and-gold.webp" },
  { slug: "first-anniversary", name: "First Anniversary Box", nameBn: "প্রথম বিবাহবার্ষিকী বক্স", mood: "love", line: "Two mugs with your date, one photo and a small cake to share.", items: ["Two custom photo mugs", "Framed photo print", "Mini cake", "Roses", "Heart balloons"], art: ["heartballoons", "roses", "mug", "frame", "cake"], base: "box", colors: ["#C2415A", "#FCE1E4"], price: 3900, imageUrl: "/images/hampers/first-anniversary.webp" },
  { slug: "midnight-surprise", name: "Midnight Surprise", nameBn: "মাঝরাতের চমক", mood: "love", line: "For the 12 am knock on the door. Tell us early, so we can check the timing.", items: ["Heart balloon bunch", "Chocolate bouquet", "Scented candle", "Teddy bear", "Note card"], art: ["heartballoons", "teddy", "goldchoc", "candle"], base: "box", colors: ["#2B2350", "#E8C7F0"], price: 3500 },
  { slug: "matching-pair", name: "The Matching Pair", nameBn: "কাপল কম্বো", mood: "love", line: "Two T-shirts that match quietly, not loudly.", items: ["Two custom couple T-shirts", "Chocolate bars", "Mixed flowers", "Photo card"], art: ["mixedflowers", "tshirt", "chocbar", "card"], base: "box", colors: ["#B4532A", "#FBE4CF"], price: 2900 },

  { slug: "balloon-pop-birthday", name: "Balloon Pop Birthday", nameBn: "বেলুন বার্থডে হ্যাম্পার", mood: "birthday", line: "The loud, happy one. Best opened in front of everybody.", items: ["Colourful balloon bouquet", "Birthday cake", "Custom name mug", "Assorted chocolate bars", "Birthday card"], art: ["balloons", "cake", "mug", "chocbar"], base: "box", colors: ["#E85D04", "#FFE6B8"], price: 3200, imageUrl: "/images/hampers/balloon-pop-birthday.webp" },
  { slug: "best-friend-box", name: "Best Friend Box", nameBn: "বেস্ট ফ্রেন্ড বক্স", mood: "birthday", line: "One inside joke, printed on a T-shirt, with snacks for the photo session.", items: ["Custom T-shirt with your joke", "Chocolate bars", "Snack mix", "Balloons", "Photo card"], art: ["balloons", "tshirt", "snacks", "chocbar"], base: "box", colors: ["#0E7490", "#D5F2F5"], price: 2300 },
  { slug: "sweet-sixteen", name: "Sweet Teen Box", nameBn: "টিন বার্থডে বক্স", mood: "birthday", line: "Lip care, a cute mug and pink balloons for a teenager.", items: ["Lip care and face mask set", "Custom mug", "Pink balloon bunch", "Chocolates", "Mini teddy"], art: ["balloons", "skincare", "mug", "teddy"], base: "box", colors: ["#D94C8A", "#FFE0EC"], price: 2800 },
  { slug: "little-one-birthday", name: "Little One's Birthday", nameBn: "ছোট্ট সোনামণির জন্মদিন", mood: "birthday", line: "Large teddy, small cake and a story book for bedtime.", items: ["Teddy bear", "Story book", "Balloon bunch", "Mini cake", "Name card"], art: ["balloons", "teddy", "book", "cake"], base: "basket", colors: ["#2A9D8F", "#DDF5EF"], price: 3200 },
  { slug: "for-him-birthday", name: "His Birthday Kit", nameBn: "ছেলেদের বার্থডে কিট", mood: "birthday", line: "A gift for the man who says he needs nothing.", items: ["Custom cap", "Grooming set", "Dark chocolate", "Photo mug", "Card"], art: ["cap", "skincare", "chocbar", "mug"], base: "box", colors: ["#22333B", "#DDE5E8"], price: 2600 },

  { slug: "ma-with-love", name: "Ma, With Love", nameBn: "মায়ের জন্য ভালোবাসা", mood: "family", line: "Fresh flowers, her favourite tea and a mug with the family photo.", items: ["Seasonal fresh flowers", "Family photo mug", "Premium tea", "Hand cream", "Handwritten letter card"], art: ["mixedflowers", "mug", "tea", "skincare"], base: "basket", colors: ["#A33B66", "#FBE3EE"], price: 2500, imageUrl: "/images/hampers/ma-with-love.webp" },
  { slug: "baba-comfort", name: "Baba's Comfort Box", nameBn: "বাবার জন্য আরামের বক্স", mood: "family", line: "A soft T-shirt, good tea and something to nibble while watching the news.", items: ["Comfort-fit custom T-shirt", "Tea and biscuits", "Dates or nuts", "Photo mug"], art: ["tshirt", "tea", "dates", "mug"], base: "box", colors: ["#3D5A40", "#E4EEDD"], price: 1900 },
  { slug: "family-movie-night", name: "Family Movie Night", nameBn: "ফ্যামিলি মুভি নাইট", mood: "family", line: "Everything except the film.", items: ["Popcorn and snack mix", "Chocolate bars", "Four custom name mugs", "Scented candle"], art: ["snacks", "mug", "chocbar", "candle"], base: "basket", colors: ["#7A2E1D", "#FFE3C9"], price: 2600 },
  { slug: "new-baby", name: "Hello, Little One", nameBn: "নতুন অতিথি", mood: "family", line: "For the baby, with something for the tired mother too.", items: ["Soft baby set", "Teddy bear", "Mother's skincare treat", "Pastel balloons", "Welcome card"], art: ["balloons", "baby", "teddy", "skincare"], base: "basket", colors: ["#6FA8DC", "#E6F1FB"], price: 3500 },

  { slug: "eid-morning", name: "Eid Morning Hamper", nameBn: "ঈদের সকাল", mood: "festive", line: "Dates, sweets and perfume for the first visit of the day.", items: ["Premium dates", "Assorted chocolates", "Attar or perfume", "Scented candle", "Eid card with your family name"], art: ["dates", "goldchoc", "perfume", "candle"], base: "box", colors: ["#14532D", "#E5F2DC"], price: 2800, imageUrl: "/images/hampers/eid-morning.webp" },
  { slug: "ramadan-iftar", name: "Iftar Table Basket", nameBn: "ইফতার ঝুড়ি", mood: "festive", line: "A useful basket to send to parents or neighbours in Ramadan.", items: ["Dates", "Seasonal fruit", "Juice and drinks mix", "Nuts", "Ramadan card"], art: ["fruit", "dates", "snacks", "card"], base: "basket", colors: ["#1F5F5B", "#DDF1EC"], price: 2500 },
  { slug: "boishakhi-dala", name: "Boishakhi Dala", nameBn: "বৈশাখী ডালা", mood: "festive", line: "Red and white, with a custom T-shirt and traditional snacks.", items: ["Custom Boishakhi T-shirt", "Traditional sweets and snacks", "Marigold and mixed flowers", "Hand-painted style card"], art: ["sunflowers", "tshirt", "snacks", "card"], base: "basket", colors: ["#C1121F", "#FFF1DC"], price: 2200 },
  { slug: "puja-special", name: "Puja Special Dala", nameBn: "পূজার বিশেষ ডালা", mood: "festive", line: "Sweets, flowers and candlelight for the festive days.", items: ["Assorted sweets", "Marigold and mixed flowers", "Scented candles", "Fruit", "Greeting card"], art: ["sunflowers", "candle", "fruit", "card"], base: "basket", colors: ["#B45309", "#FFEBC2"], price: 2200 },

  { slug: "glow-and-relax", name: "Glow & Relax Box", nameBn: "গ্লো অ্যান্ড রিল্যাক্স", mood: "care", line: "An evening off: skincare, a candle and a cup of tea.", items: ["Skincare set chosen for her skin", "Lip mask", "Scented candle", "Tea", "Mixed flowers"], art: ["mixedflowers", "skincare", "candle", "tea"], base: "box", colors: ["#7D6B9D", "#EFE8F8"], price: 3200 },
  { slug: "get-well-soon", name: "Get Well Soon", nameBn: "দ্রুত সুস্থ হয়ে উঠুন", mood: "care", line: "Gentle, cheerful and easy to eat.", items: ["Seasonal fruit basket", "Sunflowers", "Herbal tea", "Book or puzzle", "Get well card"], art: ["sunflowers", "fruit", "tea", "book"], base: "basket", colors: ["#D9A404", "#FFF6D1"], price: 2400 },
  { slug: "thank-you-teacher", name: "Thank You, Teacher", nameBn: "ধন্যবাদ, শিক্ষক", mood: "care", line: "Small, respectful and personal.", items: ["Name mug", "Notebook and pen", "Flowers", "Chocolates", "Class message card"], art: ["tulips", "mug", "book", "goldchoc"], base: "box", colors: ["#1D4E89", "#DFEAF6"], price: 1600 },
  { slug: "sorry-box", name: "The Sorry Box", nameBn: "স্যরি বক্স", mood: "care", line: "For when a message is not enough.", items: ["White or pink flowers", "Teddy bear", "Chocolate bouquet", "Your apology, printed on a card"], art: ["tulips", "teddy", "goldchoc", "card"], base: "box", colors: ["#9A6A8D", "#F9E7F1"], price: 2500 },

  { slug: "graduate", name: "The Graduate", nameBn: "গ্র্যাজুয়েশন হ্যাম্পার", mood: "milestone", line: "Convocation day in one box.", items: ["Bouquet of sunflowers", "Custom graduation T-shirt", "Framed photo print", "Gold balloons", "Chocolates"], art: ["balloons", "sunflowers", "tshirt", "frame"], base: "box", colors: ["#1E3A5F", "#F9E9B8"], price: 3400 },
  { slug: "new-job", name: "First Day at Work", nameBn: "নতুন চাকরির শুভেচ্ছা", mood: "milestone", line: "A desk that feels like theirs from the first morning.", items: ["Custom desk mug", "Notebook and pen", "Coffee or tea", "Chocolate", "Congratulations card"], art: ["mug", "book", "tea", "chocbar"], base: "box", colors: ["#374151", "#E5E9EF"], price: 1500 },
  { slug: "bride-to-be", name: "Bride-to-Be Dala", nameBn: "হবু বউয়ের ডালা", mood: "milestone", line: "For the holud evening, with a T-shirt for the getting-ready photos.", items: ["Custom bride T-shirt", "Skincare and lip set", "Scented candle", "Roses", "Sweets"], art: ["roses", "tshirt", "skincare", "candle"], base: "basket", colors: ["#E0A100", "#FFF2CC"], price: 3500 },
  { slug: "new-home", name: "New Home Basket", nameBn: "নতুন বাসার ঝুড়ি", mood: "milestone", line: "Useful on the first night, before the boxes are open.", items: ["Family name mugs", "Scented candle", "Snacks and tea", "Fresh flowers", "Framed print"], art: ["tulips", "mug", "candle", "frame"], base: "basket", colors: ["#52734D", "#EAF3E3"], price: 2700 },
];
