// The beauty and personal care range customers can ask about.
//
// Rules for this list:
// - Pack sizes and key ingredients are the brands' own published facts.
// - No medical, whitening or "fairness" promises.
// - MARKET_PRICES are typical Bangladeshi shop prices looked up on 2026-12-30, as
//   the owner asked. The owner changes them in Admin > Beauty & Hamper Prices.
//   An item without a price shows "Price on request"; do not guess one.
// - Never add the whitening creams that BSTI banned for mercury or
//   hydroquinone. beautyProducts.test.ts blocks the known names.

export const BEAUTY_CATEGORIES = [
  { id: "sun", label: "Sun care" },
  { id: "cleanse", label: "Cleansers" },
  { id: "treat", label: "Serums and toners" },
  { id: "moisture", label: "Moisturisers" },
  { id: "makeup", label: "Makeup" },
  { id: "hair", label: "Hair" },
  { id: "body", label: "Body and lips" },
  { id: "men", label: "Men's grooming" },
] as const;

export const BEAUTY_NEEDS = [
  { id: "oily", label: "Oily or breakout-prone skin" },
  { id: "dry", label: "Dry or tight skin" },
  { id: "sensitive", label: "Easily irritated skin" },
  { id: "dull", label: "Dull look and dark spots" },
  { id: "sunny", label: "Long days in the sun" },
  { id: "hair", label: "Frizzy, dry or oily hair" },
  { id: "event", label: "Wedding or party makeup" },
  { id: "sweat", label: "Heat, sweat and odour" },
] as const;

export type BeautyCategory = (typeof BEAUTY_CATEGORIES)[number]["id"];
export type BeautyNeed = (typeof BEAUTY_NEEDS)[number]["id"];
export type PackShape = "tube" | "dropper" | "pump" | "jar" | "bottle" | "spray" | "compact" | "lipstick" | "wand" | "pencil" | "rollon" | "sachet" | "bar" | "razor";

export interface BeautyProduct {
  slug: string;
  brand: string;
  name: string;
  size: string;
  category: BeautyCategory;
  needs: BeautyNeed[];
  shape: PackShape;
  /** Pack and label colours for the illustration. */
  colors: [string, string];
  key: string;
  about: string;
  use: string;
  care?: string;
  /** Taka. */
  price?: number;
  /** Set by the owner in Admin. */
  oldPrice?: number;
  imageUrl?: string;
  soldOut?: boolean;
}

const SUN_USE = "Last step in the morning. Use two finger lengths for face and neck, and apply again every two hours outdoors.";
const ACID_CARE = "Start with two evenings a week and always wear sunscreen in the day.";
const PATCH = "Try a little behind the ear first and wait a day.";

type Row = [slug: string, brand: string, name: string, size: string, category: BeautyCategory, needs: BeautyNeed[], shape: PackShape, colors: [string, string], key: string, about: string, use: string, care?: string];

const ROWS: Row[] = [
  // Sun care
  ["boj-relief-sun", "Beauty of Joseon", "Relief Sun: Rice + Probiotics SPF50+ PA++++", "50 ml", "sun", ["sunny", "dry", "sensitive"], "tube", ["#F4E7CF", "#B98A4A"], "Rice extract, grain ferment extracts", "A creamy sunscreen that feels like a light moisturiser and leaves no white cast on most skin tones.", SUN_USE],
  ["skin1004-water-fit-sun", "SKIN1004", "Madagascar Centella Hyalu-Cica Water-Fit Sun Serum SPF50+ PA++++", "50 ml", "sun", ["sunny", "oily", "sensitive"], "tube", ["#EAF3EF", "#5E8F7D"], "Centella asiatica, hyaluronic acid", "Thin and watery like a serum. A good first sunscreen if you dislike a heavy feel.", SUN_USE],
  ["biore-aqua-rich", "Bioré", "UV Aqua Rich Watery Essence SPF50+ PA++++", "70 g", "sun", ["sunny", "oily"], "tube", ["#DCEEFB", "#2C74B3"], "Water-based gel texture", "A splashy Japanese essence that sinks in fast and sits well under makeup.", SUN_USE],
  ["round-lab-birch-sun", "Round Lab", "Birch Juice Moisturizing Sunscreen SPF50+ PA++++", "50 ml", "sun", ["sunny", "dry"], "tube", ["#E3F1F8", "#6AA7C4"], "Birch juice, hyaluronic acid", "A dewy, moisturising sunscreen for skin that feels tight by noon.", SUN_USE],
  ["skin-aqua-tone-up", "Rohto Skin Aqua", "Tone Up UV Essence Lavender SPF50+ PA++++", "80 g", "sun", ["sunny", "event"], "tube", ["#E9DEF6", "#9C7CC7"], "Lavender-tinted UV essence", "Adds a soft lavender tint that evens out a yellow tone in photos. It washes off with cleanser.", SUN_USE],
  ["missha-sun-milk", "Missha", "All Around Safe Block Essence Sun Milk SPF50+ PA+++", "70 ml", "sun", ["sunny", "oily"], "bottle", ["#FBE3EA", "#D9688B"], "Lightweight milk texture", "A shake-well sun milk that dries down smooth. A long-time favourite for humid days.", SUN_USE],
  ["dermaco-aqua-gel", "The Derma Co", "1% Hyaluronic Sunscreen Aqua Gel SPF50 PA++++", "50 g", "sun", ["sunny", "oily"], "tube", ["#E4F1FF", "#3D7DCA"], "Hyaluronic acid", "An Indian aqua gel made for hot, sticky weather. No thick layer to rub in.", SUN_USE],

  // Cleansers
  ["cosrx-low-ph", "COSRX", "Low pH Good Morning Gel Cleanser", "150 ml", "cleanse", ["oily", "sensitive"], "tube", ["#EEF6EC", "#4F8F5B"], "Tea tree oil, betaine salicylate", "A mildly acidic gel for morning washing. Cleans without the squeaky, stretched feeling.", "Massage on damp skin for 30 seconds, then rinse."],
  ["cosrx-salicylic-cleanser", "COSRX", "Salicylic Acid Daily Gentle Cleanser", "150 ml", "cleanse", ["oily"], "tube", ["#EAF5F2", "#2E8B7A"], "Salicylic acid", "A foaming wash for oily skin and clogged pores.", "Use once a day at first. Rinse well.", ACID_CARE],
  ["cerave-foaming", "CeraVe", "Foaming Facial Cleanser", "236 ml", "cleanse", ["oily", "sensitive"], "pump", ["#F2F8FB", "#2E9E8F"], "Three ceramides, niacinamide, hyaluronic acid", "Fragrance-free and simple. For normal to oily skin that still gets dry after washing.", "Morning and night on wet skin."],
  ["cetaphil-gentle", "Cetaphil", "Gentle Skin Cleanser", "236 ml", "cleanse", ["dry", "sensitive"], "bottle", ["#F4F9FF", "#1F6FB2"], "Glycerin, niacinamide, panthenol", "A creamy, low-foam cleanser that many people with easily irritated skin start with.", "Massage gently, then rinse or wipe off with a soft cloth."],
  ["simple-facial-wash", "Simple", "Kind to Skin Refreshing Facial Wash", "150 ml", "cleanse", ["sensitive", "oily"], "tube", ["#EFF8E8", "#6BB03F"], "Pro-vitamin B5, vitamin E", "A no-perfume, no-colour gel wash at an everyday price.", "Morning and night."],
  ["himalaya-neem", "Himalaya", "Purifying Neem Face Wash", "150 ml", "cleanse", ["oily"], "tube", ["#E6F4DF", "#2E7D32"], "Neem, turmeric", "A familiar neem gel for oily skin, and one of the easiest to find again.", "Once or twice a day."],
  ["anua-heartleaf-foam", "Anua", "Heartleaf Quercetinol Pore Deep Cleansing Foam", "150 ml", "cleanse", ["oily"], "tube", ["#EEF4E4", "#7C9A54"], "Heartleaf extract", "A dense foam for evenings, after a day of dust and sunscreen.", "Second step, after an oil or balm cleanser."],
  ["heimish-all-clean", "Heimish", "All Clean Balm", "120 ml", "cleanse", ["dry", "event"], "jar", ["#FFF7F0", "#D8A98B"], "Coconut-derived oils, shea butter", "A solid balm that melts into oil and lifts long-wear makeup and sunscreen.", "Massage on dry skin, add water, rinse, then use a face wash."],
  ["garnier-micellar", "Garnier", "SkinActive Micellar Cleansing Water", "400 ml", "cleanse", ["sensitive", "event"], "bottle", ["#FDE7EF", "#E0568A"], "Micelles in water", "Removes light makeup with a cotton pad. Handy after late events.", "Wipe gently, then wash your face."],

  // Serums and toners
  ["cosrx-snail-96", "COSRX", "Advanced Snail 96 Mucin Power Essence", "100 ml", "treat", ["dry", "dull"], "pump", ["#F7F3EA", "#A58A5B"], "96% snail secretion filtrate", "The stretchy essence everyone has seen in a video. Gives a plump, hydrated feel.", "Two pumps after toner, before cream.", PATCH],
  ["anua-heartleaf-toner", "Anua", "Heartleaf 77% Soothing Toner", "250 ml", "treat", ["sensitive", "oily"], "bottle", ["#F1F6E6", "#8AA65A"], "77% heartleaf extract", "A light, watery toner used to calm skin after washing.", "Pat in with hands, or soak pads and leave on for five minutes."],
  ["anua-niacinamide-txa", "Anua", "Niacinamide 10% + TXA 4% Serum", "30 ml", "treat", ["dull"], "dropper", ["#FFF1DC", "#E59B3A"], "Niacinamide, tranexamic acid", "For uneven tone and marks left after spots. Needs weeks, not days.", "A few drops at night, and sunscreen every morning.", PATCH],
  ["axisy-dark-spot", "AXIS-Y", "Dark Spot Correcting Glow Serum", "50 ml", "treat", ["dull"], "tube", ["#F8E9D8", "#C9803F"], "5% niacinamide, plant extracts", "A milky serum for a brighter, more even look.", "After toner, once or twice a day.", PATCH],
  ["boj-glow-serum", "Beauty of Joseon", "Glow Serum: Propolis + Niacinamide", "30 ml", "treat", ["dull", "oily"], "dropper", ["#FBE8B8", "#C58A1C"], "60% propolis extract, 2% niacinamide", "Honey-like texture with a glossy finish. For skin that is both oily and tired.", "Two to three drops before cream.", "Avoid it if you are allergic to bee products."],
  ["boj-revive-eye", "Beauty of Joseon", "Revive Eye Serum: Ginseng + Retinal", "30 ml", "treat", ["dry"], "tube", ["#F3E2D2", "#A8643C"], "Ginseng extract, retinal", "A light eye cream for fine dry lines.", "A rice-grain amount around the eye bone at night.", "Contains a vitamin A form. Do not use it while pregnant or breastfeeding without asking a doctor."],
  ["ordinary-niacinamide", "The Ordinary", "Niacinamide 10% + Zinc 1%", "30 ml", "treat", ["oily"], "dropper", ["#F2F2F2", "#3A3A3A"], "Niacinamide, zinc PCA", "A water serum for shine and the look of large pores.", "A few drops before cream, morning or night.", PATCH],
  ["ordinary-ha", "The Ordinary", "Hyaluronic Acid 2% + B5", "30 ml", "treat", ["dry"], "dropper", ["#EEF3F7", "#4A6A85"], "Hyaluronic acid, vitamin B5", "Adds water to thirsty skin. Works in winter and in cold offices.", "Apply to damp skin and seal with cream."],
  ["skin1004-ampoule", "SKIN1004", "Madagascar Centella Ampoule", "100 ml", "treat", ["sensitive", "oily"], "dropper", ["#E8F0E4", "#6C8B5E"], "Centella asiatica extract", "One main ingredient and very little else. A calm choice for reactive skin.", "A few drops after toner."],
  ["somebymi-miracle-toner", "Some By Mi", "AHA BHA PHA 30 Days Miracle Toner", "150 ml", "treat", ["oily"], "bottle", ["#E3F2E6", "#3C8D53"], "AHA, BHA, PHA, tea tree", "An exfoliating toner for rough texture and blocked pores.", "On a cotton pad in the evening.", ACID_CARE],
  ["cosrx-bha", "COSRX", "BHA Blackhead Power Liquid", "100 ml", "treat", ["oily"], "pump", ["#EDEFF2", "#4B5563"], "4% betaine salicylate", "A leave-on liquid for blackheads around the nose and chin.", "Thin layer at night on dry skin.", ACID_CARE],
  ["cosrx-pimple-patch", "COSRX", "Acne Pimple Master Patch", "24 patches", "treat", ["oily"], "sachet", ["#EAF4FB", "#4E9CC9"], "Hydrocolloid", "Small stickers that cover a spot and stop you touching it.", "On clean, dry skin overnight."],

  // Moisturisers
  ["cerave-cream", "CeraVe", "Moisturizing Cream", "340 g", "moisture", ["dry", "sensitive"], "jar", ["#F3F8FC", "#2B7FB8"], "Three ceramides, hyaluronic acid", "A rich, fragrance-free cream for face and body. One tub can serve a family in winter.", "After bathing, while skin is still damp."],
  ["cosrx-snail-92", "COSRX", "Advanced Snail 92 All In One Cream", "100 g", "moisture", ["dry", "dull"], "jar", ["#F6EFE2", "#A88854"], "92% snail secretion filtrate", "A gel cream that partners with the snail essence.", "Last step at night.", PATCH],
  ["illiyoon-ceramide", "Illiyoon", "Ceramide Ato Concentrate Cream", "200 ml", "moisture", ["dry", "sensitive"], "tube", ["#EDF5FA", "#5C9DC0"], "Ceramide capsules", "A family cream for dry, tight skin that is gentle enough for daily use.", "Face and body, as often as needed."],
  ["neutrogena-hydro-boost", "Neutrogena", "Hydro Boost Water Gel", "50 ml", "moisture", ["oily"], "jar", ["#D9F0FB", "#1E88C7"], "Hyaluronic acid", "A cool blue gel for people who dislike cream.", "Morning and night."],
  ["ponds-super-light-gel", "Pond's", "Super Light Gel", "100 ml", "moisture", ["oily"], "jar", ["#E4F4F9", "#E45C8F"], "Hyaluronic acid, vitamin E, glycerin", "A budget water gel that disappears in seconds.", "Morning, under sunscreen."],
  ["nivea-soft", "NIVEA", "Soft Light Moisturising Cream", "50 ml", "moisture", ["dry"], "jar", ["#F6FAFF", "#1D4F9E"], "Jojoba oil, vitamin E", "A light everyday cream for face, hands and body.", "Any time skin feels dry."],

  // Makeup
  ["maybelline-fit-me", "Maybelline New York", "Fit Me Matte + Poreless Foundation", "30 ml", "makeup", ["event", "oily"], "bottle", ["#E9C9A5", "#3B3B3B"], "Micro-powders for a matte finish", "A wide shade range for South Asian skin. Tell us your undertone and we help you choose.", "Blend with a damp sponge from the centre outwards."],
  ["maybelline-concealer", "Maybelline New York", "Fit Me Concealer", "6.8 ml", "makeup", ["event"], "wand", ["#E8C6A0", "#2F2F2F"], "Oil-free liquid", "Covers dark circles without a thick layer.", "Three dots, then tap with a fingertip."],
  ["lagirl-pro-conceal", "L.A. Girl", "HD Pro Conceal", "8 g", "makeup", ["event"], "tube", ["#DDB287", "#1F1F1F"], "Crease-resistant liquid", "The orange shade is a well-known trick under foundation for dark circles.", "A tiny amount. Set with powder."],
  ["maybelline-matte-ink", "Maybelline New York", "SuperStay Matte Ink Liquid Lipstick", "5 ml", "makeup", ["event"], "wand", ["#A6323E", "#2A1215"], "Long-wear liquid colour", "Stays through a wedding dinner. Take it off with an oil cleanser.", "One thin coat. Let it dry before pressing lips together."],
  ["romand-juicy-tint", "rom&nd", "Juicy Lasting Tint", "5.5 g", "makeup", ["event"], "wand", ["#D9576B", "#F3C4C9"], "Glossy lip stain", "A shiny Korean tint that leaves colour after the gloss fades.", "One layer for daytime, two for evening."],
  ["maybelline-sky-high", "Maybelline New York", "Lash Sensational Sky High Mascara", "7.2 ml", "makeup", ["event"], "wand", ["#E58FB1", "#2B2B2B"], "Bamboo extract, flexible brush", "Length without heavy clumps.", "Wiggle from root to tip."],
  ["essence-lash-princess", "essence", "Lash Princess False Lash Effect Mascara", "12 ml", "makeup", ["event"], "wand", ["#5B8C6B", "#1C1C1C"], "Conic fibre brush", "Dramatic lashes at a student price.", "Two coats. Let the first dry a little."],
  ["maybelline-colossal", "Maybelline New York", "The Colossal Kajal", "0.35 g", "makeup", ["event", "sweat"], "pencil", ["#F4C430", "#1A1A1A"], "Smudge-resistant pencil", "Deep black for the waterline, made for hot days.", "Twist up a little. Do not sharpen."],
  ["lakme-eyeconic", "Lakmé", "Eyeconic Kajal", "0.35 g", "makeup", ["event", "sweat"], "pencil", ["#3B4C9B", "#111827"], "Twist-up pencil", "A soft kajal that many people grew up with. Comes in several colours.", "Line, then smudge within 30 seconds."],
  ["rimmel-stay-matte", "Rimmel London", "Stay Matte Pressed Powder", "14 g", "makeup", ["event", "oily"], "compact", ["#E7C8A9", "#6B2D3E"], "Mineral shine control", "Keeps the T-zone calm in photos.", "Press on, do not rub."],
  ["nyx-setting-spray", "NYX Professional Makeup", "Matte Finish Setting Spray", "60 ml", "makeup", ["event", "sweat"], "spray", ["#F1F1F1", "#222222"], "Light mist, matte finish", "Holds a full face through gaye holud heat.", "Hold at arm's length. Four sprays."],

  // Hair
  ["loreal-extraordinary-oil", "L'Oréal Paris", "Elvive Extraordinary Oil", "100 ml", "hair", ["hair"], "pump", ["#D79A2B", "#7A4A12"], "Blend of flower oils", "A finishing oil for rough, frizzy ends.", "One or two pumps on damp or dry ends."],
  ["mielle-rosemary", "Mielle Organics", "Rosemary Mint Scalp & Hair Strengthening Oil", "59 ml", "hair", ["hair"], "dropper", ["#E9E0C9", "#4C6B3C"], "Rosemary, mint, biotin", "The TikTok scalp oil. Strong mint feel.", "Massage a few drops into the scalp, then wash out after an hour or overnight.", PATCH],
  ["livon-serum", "Livon", "Hair Serum", "Several sizes", "hair", ["hair", "event"], "bottle", ["#F4D8E6", "#B53474"], "Silicones, vitamin E", "Quick shine and fewer tangles before you leave home.", "Four to five drops on towel-dried hair."],
  ["streax-serum", "Streax", "Hair Serum with Walnut Oil", "Several sizes", "hair", ["hair"], "bottle", ["#EBD5B5", "#8B4A1E"], "Walnut oil", "A smoothing serum for thick or wavy hair.", "A small amount on mid-lengths and ends."],
  ["lafz-onion-oil", "Lafz", "Essential Onion and Black Seed Hair Oil", "Several sizes", "hair", ["hair"], "bottle", ["#EADBF0", "#6D3F8C"], "Onion, black seed", "A halal-certified brand's take on two traditional hair ingredients.", "Before washing, for 30 to 60 minutes."],
  ["parachute-coconut", "Parachute", "Coconut Oil", "190 ml", "hair", ["hair", "dry"], "bottle", ["#DCEBFA", "#1565C0"], "Coconut oil", "The blue bottle in nearly every home.", "Warm a little in your palms and work through the ends."],
  ["tresemme-keratin", "TRESemmé", "Keratin Smooth Shampoo", "340 ml", "hair", ["hair"], "pump", ["#2B2B2B", "#D94F4F"], "Keratin, argan oil", "For hair that puffs up in humidity.", "Scalp only. Use conditioner on the lengths."],
  ["head-shoulders-menthol", "Head & Shoulders", "Cool Menthol Anti-Dandruff Shampoo", "Several sizes", "hair", ["hair", "sweat"], "bottle", ["#DFF1FA", "#1A73B8"], "Zinc pyrithione or piroctone olamine, menthol", "A cooling wash for a flaky, sweaty scalp.", "Leave on for a minute before rinsing."],

  // Body and lips
  ["vaseline-gluta-hya", "Vaseline", "Gluta-Hya Serum Burst Lotion", "200 ml", "body", ["dry", "dull"], "bottle", ["#FCE4EC", "#E2679A"], "Hyaluronic acid, niacinamide", "A light body lotion that breaks into water drops as you rub it in.", "After bathing, on arms and legs."],
  ["laneige-lip-mask", "Laneige", "Lip Sleeping Mask", "20 g", "body", ["dry"], "jar", ["#F6A9BE", "#C2405F"], "Berry extracts, shea butter", "A thick overnight balm. One jar lasts for months.", "A thin layer before sleep."],
  ["vaseline-jelly", "Vaseline", "Original Petroleum Jelly", "Several sizes", "body", ["dry", "sensitive"], "jar", ["#FFF6D6", "#1B4B9B"], "100% petroleum jelly", "For lips, heels and elbows in winter.", "On damp skin, as the last layer."],
  ["meril-jelly", "Meril", "Petroleum Jelly", "Several sizes", "body", ["dry"], "jar", ["#EAF7EA", "#2E8540"], "Petroleum jelly", "Made in Bangladesh by Square Toiletries and easy to carry.", "Lips and hands, any time."],
  ["stives-apricot", "St. Ives", "Fresh Skin Apricot Scrub", "170 g", "body", ["oily", "dull"], "tube", ["#FFE0BF", "#E07B2E"], "Walnut shell powder, apricot extract", "A grainy scrub. We suggest it for the body, not for sensitive faces.", "Once a week on wet skin, with light pressure."],
  ["dove-bar", "Dove", "Original Beauty Bar", "Several sizes", "body", ["dry", "sensitive"], "bar", ["#FFFFFF", "#1C4E8A"], "Moisturising cream", "Cleans without the dry feeling of ordinary soap.", "Daily shower."],
  ["nivea-pearl-rollon", "NIVEA", "Pearl & Beauty Roll-On", "50 ml", "body", ["sweat"], "rollon", ["#FBEFF4", "#C98BA5"], "Pearl extract", "A soft-scented roll-on for long commutes.", "On clean, dry underarms."],

  // Men
  ["nivea-men-deep", "NIVEA MEN", "Deep Impact Face Wash", "100 ml", "men", ["oily", "sweat"], "tube", ["#1E2A38", "#5B7C99"], "Black carbon", "A dark gel for dust, oil and a day on the road.", "Morning and after work."],
  ["garnier-men-acno", "Garnier Men", "Acno Fight Face Wash", "100 ml", "men", ["oily"], "tube", ["#0F5132", "#9BD66F"], "Salicylic acid", "A cooling wash for oily skin with breakouts.", "Once or twice a day.", ACID_CARE],
  ["gatsby-moving-rubber", "Gatsby", "Moving Rubber Spiky Edge", "80 g", "men", ["hair"], "jar", ["#F06AA0", "#2B2B2B"], "Styling wax", "The pink tub for short, textured hair. Can be restyled during the day.", "Warm a pea-size amount between dry palms."],
  ["setwet-gel", "Set Wet", "Cool Hold Styling Gel", "Several sizes", "men", ["hair"], "tube", ["#D7ECFB", "#1B6CA8"], "Water-based gel", "An easy everyday gel with a wet look.", "On damp hair. Wash out at night."],
  ["clear-men-shampoo", "Clear Men", "Anti-Dandruff Shampoo", "Several sizes", "men", ["hair", "sweat"], "bottle", ["#12243D", "#3FA9F5"], "Menthol, anti-dandruff agent", "A cool wash after football or a helmet ride.", "Two or three times a week."],
  ["nivea-men-coolkick", "NIVEA MEN", "Cool Kick Roll-On", "50 ml", "men", ["sweat"], "rollon", ["#1B3A5C", "#7FC8F8"], "Cooling agents", "A fresh scent that is not too strong for the office.", "On clean, dry underarms."],
  ["nivea-men-creme", "NIVEA MEN", "Creme", "150 ml", "men", ["dry"], "jar", ["#22405F", "#C9D6E2"], "Light moisturiser", "One tin for face, body and hands, with no shine.", "After shaving or bathing."],
  ["gillette-mach3", "Gillette", "Mach3 Razor", "1 handle, 1 blade", "men", ["sensitive"], "razor", ["#C7D0D8", "#0B5C8C"], "Three blades", "Fewer strokes, so less irritation. Refills are easy to find.", "Shave with the grain on wet skin. Rinse the blade often."],
];

/** Taka. Middle of the prices found in several Bangladeshi shops. */
const MARKET_PRICES: Record<string, number> = {
  "boj-relief-sun": 1550,
  "skin1004-water-fit-sun": 1500,
  "biore-aqua-rich": 1450,
  "round-lab-birch-sun": 1500,
  "skin-aqua-tone-up": 1550,
  "missha-sun-milk": 1270,
  "dermaco-aqua-gel": 1050,
  "cosrx-low-ph": 1050,
  "cosrx-salicylic-cleanser": 1080,
  "cerave-foaming": 2100,
  "cetaphil-gentle": 1900,
  "simple-facial-wash": 620,
  "himalaya-neem": 280,
  "anua-heartleaf-foam": 1580,
  "heimish-all-clean": 1800,
  "garnier-micellar": 1400,
  "cosrx-snail-96": 1550,
  "anua-heartleaf-toner": 1500,
  "anua-niacinamide-txa": 1650,
  "axisy-dark-spot": 1290,
  "boj-glow-serum": 1450,
  "boj-revive-eye": 1500,
  "ordinary-niacinamide": 1300,
  "ordinary-ha": 1200,
  "skin1004-ampoule": 2100,
  "somebymi-miracle-toner": 1700,
  "cosrx-bha": 1800,
  "cosrx-pimple-patch": 320,
  "cerave-cream": 3200,
  "cosrx-snail-92": 1600,
  "neutrogena-hydro-boost": 1400,
  "ponds-super-light-gel": 500,
  "nivea-soft": 310,
  "maybelline-fit-me": 1250,
  "lagirl-pro-conceal": 490,
  "maybelline-matte-ink": 1400,
  "romand-juicy-tint": 1200,
  "maybelline-sky-high": 1500,
  "maybelline-colossal": 420,
  "lakme-eyeconic": 360,
  "rimmel-stay-matte": 590,
  "nyx-setting-spray": 1500,
  "loreal-extraordinary-oil": 1850,
  "mielle-rosemary": 1600,
  "parachute-coconut": 210,
  "tresemme-keratin": 480,
  "vaseline-gluta-hya": 550,
  "laneige-lip-mask": 1500,
  "nivea-pearl-rollon": 280,
  "nivea-men-deep": 380,
  "garnier-men-acno": 420,
  "nivea-men-coolkick": 260,
};

export const BEAUTY_PRODUCTS: BeautyProduct[] = ROWS.map(([slug, brand, name, size, category, needs, shape, colors, key, about, use, care]) => ({
  slug, brand, name, size, category, needs, shape, colors, key, about, use, care, price: MARKET_PRICES[slug],
}));
