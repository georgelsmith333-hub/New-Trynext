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

export interface BeautyProduct {
  slug: string;
  brand: string;
  name: string;
  size: string;
  category: BeautyCategory;
  needs: BeautyNeed[];
  key: string;
  about: string;
  use: string;
  care?: string;
  /** Taka. */
  price?: number;
  /** Set by the owner in Admin. */
  oldPrice?: number;
  /** A photo of the real pack. Items without one are listed by name only, never with a made-up picture. */
  imageUrl?: string;
  /** Where the photo comes from: an Open Beauty Facts barcode (CC BY-SA), or the brand's own product page. */
  photoSource?: string;
  soldOut?: boolean;
}

/** Soft backdrop for each kind of product. Pack photos are on white and blend into it. */
export const BEAUTY_TONES: Record<BeautyCategory, string> = {
  sun: "linear-gradient(160deg,#FFF1CC,#FFDDA6)", cleanse: "linear-gradient(160deg,#E3F5EC,#C2E6D6)", treat: "linear-gradient(160deg,#FBEBDD,#F1D2BA)", moisture: "linear-gradient(160deg,#E6F0FA,#C9DDF2)",
  makeup: "linear-gradient(160deg,#FDE3E8,#F8C6D0)", hair: "linear-gradient(160deg,#ECE7FA,#D5CBF1)", body: "linear-gradient(160deg,#FFEBDD,#FFD3BC)", men: "linear-gradient(160deg,#E1EAF0,#C0D1DC)",
};

const SUN_USE = "Last step in the morning. Use two finger lengths for face and neck, and apply again every two hours outdoors.";
const ACID_CARE = "Start with two evenings a week and always wear sunscreen in the day.";
const PATCH = "Try a little behind the ear first and wait a day.";

type Row = [slug: string, brand: string, name: string, size: string, category: BeautyCategory, needs: BeautyNeed[], key: string, about: string, use: string, care?: string];

const ROWS: Row[] = [
  // Sun care
  ["boj-relief-sun", "Beauty of Joseon", "Relief Sun: Rice + Probiotics SPF50+ PA++++", "50 ml", "sun", ["sunny", "dry", "sensitive"], "Rice extract, grain ferment extracts", "A creamy sunscreen that feels like a light moisturiser and leaves no white cast on most skin tones.", SUN_USE],
  ["skin1004-water-fit-sun", "SKIN1004", "Madagascar Centella Hyalu-Cica Water-Fit Sun Serum SPF50+ PA++++", "50 ml", "sun", ["sunny", "oily", "sensitive"], "Centella asiatica, hyaluronic acid", "Thin and watery like a serum. A good first sunscreen if you dislike a heavy feel.", SUN_USE],
  ["biore-aqua-rich", "Bioré", "UV Aqua Rich Watery Essence SPF50+ PA++++", "70 g", "sun", ["sunny", "oily"], "Water-based gel texture", "A splashy Japanese essence that sinks in fast and sits well under makeup.", SUN_USE],
  ["round-lab-birch-sun", "Round Lab", "Birch Juice Moisturizing Sunscreen SPF50+ PA++++", "50 ml", "sun", ["sunny", "dry"], "Birch juice, hyaluronic acid", "A dewy, moisturising sunscreen for skin that feels tight by noon.", SUN_USE],
  ["skin-aqua-tone-up", "Rohto Skin Aqua", "Tone Up UV Essence Lavender SPF50+ PA++++", "80 g", "sun", ["sunny", "event"], "Lavender-tinted UV essence", "Adds a soft lavender tint that evens out a yellow tone in photos. It washes off with cleanser.", SUN_USE],
  ["missha-sun-milk", "Missha", "All Around Safe Block Essence Sun Milk SPF50+ PA+++", "70 ml", "sun", ["sunny", "oily"], "Lightweight milk texture", "A shake-well sun milk that dries down smooth. A long-time favourite for humid days.", SUN_USE],
  ["dermaco-aqua-gel", "The Derma Co", "1% Hyaluronic Sunscreen Aqua Gel SPF50 PA++++", "50 g", "sun", ["sunny", "oily"], "Hyaluronic acid", "An Indian aqua gel made for hot, sticky weather. No thick layer to rub in.", SUN_USE],

  // Cleansers
  ["cosrx-low-ph", "COSRX", "Low pH Good Morning Gel Cleanser", "150 ml", "cleanse", ["oily", "sensitive"], "Tea tree oil, betaine salicylate", "A mildly acidic gel for morning washing. Cleans without the squeaky, stretched feeling.", "Massage on damp skin for 30 seconds, then rinse."],
  ["cosrx-salicylic-cleanser", "COSRX", "Salicylic Acid Daily Gentle Cleanser", "150 ml", "cleanse", ["oily"], "Salicylic acid", "A foaming wash for oily skin and clogged pores.", "Use once a day at first. Rinse well.", ACID_CARE],
  ["cerave-foaming", "CeraVe", "Foaming Facial Cleanser", "236 ml", "cleanse", ["oily", "sensitive"], "Three ceramides, niacinamide, hyaluronic acid", "Fragrance-free and simple. For normal to oily skin that still gets dry after washing.", "Morning and night on wet skin."],
  ["cetaphil-gentle", "Cetaphil", "Gentle Skin Cleanser", "236 ml", "cleanse", ["dry", "sensitive"], "Glycerin, niacinamide, panthenol", "A creamy, low-foam cleanser that many people with easily irritated skin start with.", "Massage gently, then rinse or wipe off with a soft cloth."],
  ["simple-facial-wash", "Simple", "Kind to Skin Refreshing Facial Wash", "150 ml", "cleanse", ["sensitive", "oily"], "Pro-vitamin B5, vitamin E", "A no-perfume, no-colour gel wash at an everyday price.", "Morning and night."],
  ["himalaya-neem", "Himalaya", "Purifying Neem Foaming Face Wash", "150 ml", "cleanse", ["oily"], "Neem, turmeric", "A familiar neem gel for oily skin, and one of the easiest to find again.", "Once or twice a day."],
  ["anua-heartleaf-foam", "Anua", "Heartleaf Quercetinol Pore Deep Cleansing Foam", "150 ml", "cleanse", ["oily"], "Heartleaf extract", "A dense foam for evenings, after a day of dust and sunscreen.", "Second step, after an oil or balm cleanser."],
  ["heimish-all-clean", "Heimish", "All Clean Balm", "120 ml", "cleanse", ["dry", "event"], "Coconut-derived oils, shea butter", "A solid balm that melts into oil and lifts long-wear makeup and sunscreen.", "Massage on dry skin, add water, rinse, then use a face wash."],
  ["garnier-micellar", "Garnier", "SkinActive Micellar Cleansing Water", "400 ml", "cleanse", ["sensitive", "event"], "Micelles in water", "Removes light makeup with a cotton pad. Handy after late events.", "Wipe gently, then wash your face."],

  // Serums and toners
  ["cosrx-snail-96", "COSRX", "Advanced Snail 96 Mucin Power Essence", "100 ml", "treat", ["dry", "dull"], "96% snail secretion filtrate", "The stretchy essence everyone has seen in a video. Gives a plump, hydrated feel.", "Two pumps after toner, before cream.", PATCH],
  ["anua-heartleaf-toner", "Anua", "Heartleaf 77% Soothing Toner", "250 ml", "treat", ["sensitive", "oily"], "77% heartleaf extract", "A light, watery toner used to calm skin after washing.", "Pat in with hands, or soak pads and leave on for five minutes."],
  ["anua-niacinamide-txa", "Anua", "Niacinamide 10% + TXA 4% Serum", "30 ml", "treat", ["dull"], "Niacinamide, tranexamic acid", "For uneven tone and marks left after spots. Needs weeks, not days.", "A few drops at night, and sunscreen every morning.", PATCH],
  ["axisy-dark-spot", "AXIS-Y", "Dark Spot Correcting Glow Serum", "50 ml", "treat", ["dull"], "5% niacinamide, plant extracts", "A milky serum for a brighter, more even look.", "After toner, once or twice a day.", PATCH],
  ["boj-glow-serum", "Beauty of Joseon", "Glow Serum: Propolis + Niacinamide", "30 ml", "treat", ["dull", "oily"], "60% propolis extract, 2% niacinamide", "Honey-like texture with a glossy finish. For skin that is both oily and tired.", "Two to three drops before cream.", "Avoid it if you are allergic to bee products."],
  ["boj-revive-eye", "Beauty of Joseon", "Revive Eye Serum: Ginseng + Retinal", "30 ml", "treat", ["dry"], "Ginseng extract, retinal", "A light eye cream for fine dry lines.", "A rice-grain amount around the eye bone at night.", "Contains a vitamin A form. Do not use it while pregnant or breastfeeding without asking a doctor."],
  ["ordinary-niacinamide", "The Ordinary", "Niacinamide 10% + Zinc 1%", "30 ml", "treat", ["oily"], "Niacinamide, zinc PCA", "A water serum for shine and the look of large pores.", "A few drops before cream, morning or night.", PATCH],
  ["ordinary-ha", "The Ordinary", "Hyaluronic Acid 2% + B5", "30 ml", "treat", ["dry"], "Hyaluronic acid, vitamin B5", "Adds water to thirsty skin. Works in winter and in cold offices.", "Apply to damp skin and seal with cream."],
  ["skin1004-ampoule", "SKIN1004", "Madagascar Centella Ampoule", "100 ml", "treat", ["sensitive", "oily"], "Centella asiatica extract", "One main ingredient and very little else. A calm choice for reactive skin.", "A few drops after toner."],
  ["somebymi-miracle-toner", "Some By Mi", "AHA BHA PHA 30 Days Miracle Toner", "150 ml", "treat", ["oily"], "AHA, BHA, PHA, tea tree", "An exfoliating toner for rough texture and blocked pores.", "On a cotton pad in the evening.", ACID_CARE],
  ["cosrx-bha", "COSRX", "BHA Blackhead Power Liquid", "100 ml", "treat", ["oily"], "4% betaine salicylate", "A leave-on liquid for blackheads around the nose and chin.", "Thin layer at night on dry skin.", ACID_CARE],
  ["cosrx-pimple-patch", "COSRX", "Acne Pimple Master Patch", "24 patches", "treat", ["oily"], "Hydrocolloid", "Small stickers that cover a spot and stop you touching it.", "On clean, dry skin overnight."],

  // Moisturisers
  ["cerave-cream", "CeraVe", "Moisturizing Cream", "340 g (the photo shows the 453 g tub)", "moisture", ["dry", "sensitive"], "Three ceramides, hyaluronic acid", "A rich, fragrance-free cream for face and body. One tub can serve a family in winter.", "After bathing, while skin is still damp."],
  ["cosrx-snail-92", "COSRX", "Advanced Snail 92 All In One Cream", "100 g", "moisture", ["dry", "dull"], "92% snail secretion filtrate", "A gel cream that partners with the snail essence.", "Last step at night.", PATCH],
  ["illiyoon-ceramide", "Illiyoon", "Ceramide Ato Concentrate Cream", "200 ml", "moisture", ["dry", "sensitive"], "Ceramide capsules", "A family cream for dry, tight skin that is gentle enough for daily use.", "Face and body, as often as needed."],
  ["neutrogena-hydro-boost", "Neutrogena", "Hydro Boost Water Gel", "50 ml", "moisture", ["oily"], "Hyaluronic acid", "A cool blue gel for people who dislike cream.", "Morning and night."],
  ["ponds-super-light-gel", "Pond's", "Super Light Gel", "100 ml", "moisture", ["oily"], "Hyaluronic acid, vitamin E, glycerin", "A budget water gel that disappears in seconds.", "Morning, under sunscreen."],
  ["nivea-soft", "NIVEA", "Soft Light Moisturising Cream", "50 ml", "moisture", ["dry"], "Jojoba oil, vitamin E", "A light everyday cream for face, hands and body.", "Any time skin feels dry."],

  // Makeup
  ["maybelline-fit-me", "Maybelline New York", "Fit Me Matte + Poreless Foundation", "30 ml", "makeup", ["event", "oily"], "Micro-powders for a matte finish", "A wide shade range for South Asian skin. Tell us your undertone and we help you choose.", "Blend with a damp sponge from the centre outwards."],
  ["maybelline-concealer", "Maybelline New York", "Fit Me Concealer", "6.8 ml", "makeup", ["event"], "Oil-free liquid", "Covers dark circles without a thick layer.", "Three dots, then tap with a fingertip."],
  ["lagirl-pro-conceal", "L.A. Girl", "HD Pro Conceal", "8 g", "makeup", ["event"], "Crease-resistant liquid", "The orange shade is a well-known trick under foundation for dark circles.", "A tiny amount. Set with powder."],
  ["maybelline-matte-ink", "Maybelline New York", "SuperStay Matte Ink Liquid Lipstick", "5 ml", "makeup", ["event"], "Long-wear liquid colour", "Stays through a wedding dinner. Take it off with an oil cleanser.", "One thin coat. Let it dry before pressing lips together."],
  ["romand-juicy-tint", "rom&nd", "Juicy Lasting Tint", "5.5 g", "makeup", ["event"], "Glossy lip stain", "A shiny Korean tint that leaves colour after the gloss fades.", "One layer for daytime, two for evening."],
  ["maybelline-sky-high", "Maybelline New York", "Lash Sensational Sky High Mascara", "7.2 ml", "makeup", ["event"], "Bamboo extract, flexible brush", "Length without heavy clumps.", "Wiggle from root to tip."],
  ["essence-lash-princess", "essence", "Lash Princess False Lash Effect Waterproof Mascara", "12 ml", "makeup", ["event"], "Conic fibre brush", "Dramatic lashes at a student price.", "Two coats. Let the first dry a little."],
  ["maybelline-colossal", "Maybelline New York", "The Colossal Kajal", "0.35 g", "makeup", ["event", "sweat"], "Smudge-resistant pencil", "Deep black for the waterline, made for hot days.", "Twist up a little. Do not sharpen."],
  ["lakme-eyeconic", "Lakmé", "Eyeconic Kajal", "0.35 g", "makeup", ["event", "sweat"], "Twist-up pencil", "A soft kajal that many people grew up with. Comes in several colours.", "Line, then smudge within 30 seconds."],
  ["rimmel-stay-matte", "Rimmel London", "Stay Matte Pressed Powder", "14 g", "makeup", ["event", "oily"], "Mineral shine control", "Keeps the T-zone calm in photos.", "Press on, do not rub."],
  ["nyx-setting-spray", "NYX Professional Makeup", "Matte Finish Setting Spray", "60 ml", "makeup", ["event", "sweat"], "Light mist, matte finish", "Holds a full face through gaye holud heat.", "Hold at arm's length. Four sprays."],

  // Hair
  ["loreal-extraordinary-oil", "L'Oréal Paris", "Elvive Extraordinary Oil", "100 ml", "hair", ["hair"], "Blend of flower oils", "A finishing oil for rough, frizzy ends.", "One or two pumps on damp or dry ends."],
  ["mielle-rosemary", "Mielle Organics", "Rosemary Mint Scalp & Hair Strengthening Oil", "59 ml", "hair", ["hair"], "Rosemary, mint, biotin", "The TikTok scalp oil. Strong mint feel.", "Massage a few drops into the scalp, then wash out after an hour or overnight.", PATCH],
  ["livon-serum", "Livon", "Hair Serum", "Several sizes", "hair", ["hair", "event"], "Silicones, vitamin E", "Quick shine and fewer tangles before you leave home.", "Four to five drops on towel-dried hair."],
  ["streax-serum", "Streax", "Hair Serum with Walnut Oil", "Several sizes", "hair", ["hair"], "Walnut oil", "A smoothing serum for thick or wavy hair.", "A small amount on mid-lengths and ends."],
  ["lafz-onion-oil", "Lafz", "Essential Onion and Black Seed Hair Oil", "Several sizes", "hair", ["hair"], "Onion, black seed", "A halal-certified brand's take on two traditional hair ingredients.", "Before washing, for 30 to 60 minutes."],
  ["parachute-coconut", "Parachute", "Advansed Coconut Hair Oil", "190 ml", "hair", ["hair", "dry"], "Coconut oil", "The blue bottle in nearly every home.", "Warm a little in your palms and work through the ends."],
  ["tresemme-keratin", "TRESemmé", "Keratin Smooth Shampoo", "340 ml", "hair", ["hair"], "Keratin, argan oil", "For hair that puffs up in humidity.", "Scalp only. Use conditioner on the lengths."],
  ["head-shoulders-menthol", "Head & Shoulders", "Cool Menthol Anti-Dandruff Shampoo", "Several sizes", "hair", ["hair", "sweat"], "Zinc pyrithione or piroctone olamine, menthol", "A cooling wash for a flaky, sweaty scalp.", "Leave on for a minute before rinsing."],

  // Body and lips
  ["vaseline-gluta-hya", "Vaseline", "Gluta-Hya Serum Burst Lotion", "200 ml", "body", ["dry", "dull"], "Hyaluronic acid, niacinamide", "A light body lotion that breaks into water drops as you rub it in.", "After bathing, on arms and legs."],
  ["laneige-lip-mask", "Laneige", "Lip Sleeping Mask", "20 g", "body", ["dry"], "Berry extracts, shea butter", "A thick overnight balm. One jar lasts for months.", "A thin layer before sleep."],
  ["vaseline-jelly", "Vaseline", "Original Petroleum Jelly", "Several sizes", "body", ["dry", "sensitive"], "100% petroleum jelly", "For lips, heels and elbows in winter.", "On damp skin, as the last layer."],
  ["meril-jelly", "Meril", "Petroleum Jelly", "Several sizes", "body", ["dry"], "Petroleum jelly", "Made in Bangladesh by Square Toiletries and easy to carry.", "Lips and hands, any time."],
  ["stives-apricot", "St. Ives", "Fresh Skin Apricot Scrub", "170 g", "body", ["oily", "dull"], "Walnut shell powder, apricot extract", "A grainy scrub. We suggest it for the body, not for sensitive faces.", "Once a week on wet skin, with light pressure."],
  ["dove-bar", "Dove", "Original Beauty Bar", "Several sizes", "body", ["dry", "sensitive"], "Moisturising cream", "Cleans without the dry feeling of ordinary soap.", "Daily shower."],
  ["nivea-pearl-rollon", "NIVEA", "Pearl & Beauty Roll-On", "50 ml", "body", ["sweat"], "Pearl extract", "A soft-scented roll-on for long commutes.", "On clean, dry underarms."],

  // Men
  ["nivea-men-deep", "NIVEA MEN", "Deep Face & Beard Wash", "100 ml", "men", ["oily", "sweat"], "Black carbon", "A dark gel for dust, oil and a day on the road.", "Morning and after work."],
  ["garnier-men-acno", "Garnier Men", "AcnoFight Wasabi Brightening Foam", "100 ml", "men", ["oily"], "Salicylic acid", "A cooling wash for oily skin with breakouts.", "Once or twice a day.", ACID_CARE],
  ["gatsby-moving-rubber", "Gatsby", "Moving Rubber Spiky Edge", "80 g", "men", ["hair"], "Styling wax", "The pink tub for short, textured hair. Can be restyled during the day.", "Warm a pea-size amount between dry palms."],
  ["setwet-gel", "Set Wet", "Sport Extreme Styling Gel", "Several sizes", "men", ["hair"], "Water-based gel", "An easy everyday gel with a wet look.", "On damp hair. Wash out at night."],
  ["clear-men-shampoo", "Clear Men", "Anti-Dandruff Shampoo", "Several sizes", "men", ["hair", "sweat"], "Menthol, anti-dandruff agent", "A cool wash after football or a helmet ride.", "Two or three times a week."],
  ["nivea-men-coolkick", "NIVEA MEN", "Cool Kick Roll-On", "50 ml", "men", ["sweat"], "Cooling agents", "A fresh scent that is not too strong for the office.", "On clean, dry underarms."],
  ["nivea-men-creme", "NIVEA MEN", "Creme", "150 ml", "men", ["dry"], "Light moisturiser", "One tin for face, body and hands, with no shine.", "After shaving or bathing."],
  ["gillette-mach3", "Gillette", "Mach3 Turbo Blades", "8 cartridges", "men", ["sensitive"], "Three blades", "Fewer strokes, so less irritation. Refills are easy to find.", "Shave with the grain on wet skin. Rinse the blade often."],

  // Added on 2026-12-31, each with a photo of the real pack
  ["cosrx-aloe-sun", "COSRX", "Aloe Soothing Sun Cream SPF50+ PA+++", "50 ml", "sun", ["sunny", "dry", "sensitive"], "Aloe leaf extract", "A soft, moisturising sunscreen for normal and dry skin.", SUN_USE],
  ["lakme-sun-expert", "Lakmé", "9 to 5 Sun Expert Super Matte Sunscreen", "50 ml", "sun", ["sunny", "oily"], "Matte finish", "Easy to find here and made for sticky weather. It dries down matte.", SUN_USE],
  ["cerave-hydrating", "CeraVe", "Hydrating Facial Cleanser", "236 ml", "cleanse", ["dry", "sensitive"], "Three ceramides, hyaluronic acid", "A creamy wash that does not foam, for skin that feels tight after soap.", "Massage onto wet skin for half a minute and rinse. Morning and night."],
  ["cetaphil-oily", "Cetaphil", "Oily Skin Cleanser", "236 ml", "cleanse", ["oily", "sensitive"], "Light foaming gel", "Takes off oil and sunscreen without the squeaky feeling.", "Massage onto wet skin for half a minute and rinse. Morning and night."],
  ["cetaphil-daily-cleanser", "Cetaphil", "Daily Facial Cleanser", "236 ml", "cleanse", ["oily"], "Gentle foaming gel", "An everyday wash for normal to oily skin.", "Massage onto wet skin for half a minute and rinse. Morning and night."],
  ["simple-micellar-gel", "Simple", "Micellar Gel Wash", "150 ml", "cleanse", ["sensitive", "dry"], "Micelles, no added perfume", "A light gel for removing the day without strong scent.", "Massage onto wet skin for half a minute and rinse. Morning and night."],
  ["simple-purifying-gel", "Simple", "Purifying Gel Wash", "150 ml", "cleanse", ["oily", "sensitive"], "Gel texture, no added perfume", "A fresh wash for combination and oily skin.", "Massage onto wet skin for half a minute and rinse. Morning and night."],
  ["ordinary-squalane-cleanser", "The Ordinary", "Squalane Cleanser", "50 ml", "cleanse", ["dry", "sensitive"], "Squalane", "A balm-like cleanser that melts makeup and rinses clean.", "Rub between dry hands until it turns oily, massage over the face, then rinse."],
  ["cosrx-hyaluronic-cleanser", "COSRX", "Hydrium Triple Hyaluronic Moisturizing Cleanser", "150 ml", "cleanse", ["dry"], "Three kinds of hyaluronic acid", "A soft foam that leaves some water in the skin.", "Massage onto wet skin for half a minute and rinse. Morning and night."],
  ["neutrogena-hydro-cleanser", "Neutrogena", "Hydro Boost Water Gel Cleanser", "200 ml", "cleanse", ["dry", "dull"], "Hyaluronic acid", "A cool gel wash that goes well with the Hydro Boost water gel.", "Massage onto wet skin for half a minute and rinse. Morning and night."],
  ["dermaco-sali-serum", "The Derma Co", "Sali-Cinamide Anti-Acne Serum", "30 ml", "treat", ["oily"], "2% salicylic acid, 5% niacinamide", "An Indian serum for oily skin that breaks out often.", "Two or three drops on clean skin, before moisturiser.", ACID_CARE],
  ["ordinary-caffeine", "The Ordinary", "Caffeine Solution 5% + EGCG", "30 ml", "treat", ["dull"], "Caffeine, green tea EGCG", "A light serum people use around the eyes after short nights.", "Pat one drop around each eye, morning and night. Keep it out of the eye."],
  ["ordinary-rosehip", "The Ordinary", "100% Organic Cold-Pressed Rose Hip Seed Oil", "30 ml", "treat", ["dry", "dull"], "Rose hip seed oil", "One ingredient, nothing else. Good for dry patches in winter.", "Press a few drops over moisturiser at night."],
  ["missha-rice-mask", "Missha", "Airy Fit Sheet Mask: Rice", "19 g, 1 mask", "treat", ["dull", "event", "dry"], "Rice extract", "A sheet mask for the evening before an event.", "Leave on clean skin for 15 to 20 minutes, then pat in what is left."],
  ["cerave-daily-lotion", "CeraVe", "Daily Moisturizing Lotion", "355 ml", "moisture", ["dry", "sensitive"], "Three ceramides, hyaluronic acid", "A light lotion for face and body that sinks in fast.", "Smooth over slightly damp skin after a bath."],
  ["cerave-pm-lotion", "CeraVe", "PM Facial Moisturizing Lotion", "89 ml", "moisture", ["oily", "sensitive"], "Niacinamide, ceramides", "A thin night lotion that suits oily skin too.", "Use as the last step at night."],
  ["cerave-sa-cream", "CeraVe", "SA Cream for Rough & Bumpy Skin", "340 g", "moisture", ["dry"], "Salicylic acid, ceramides", "For rough elbows, heels and bumpy upper arms.", "Once a day on rough areas. Not for broken skin.", ACID_CARE],
  ["cetaphil-lotion", "Cetaphil", "Moisturizing Lotion", "236 ml", "moisture", ["dry", "sensitive"], "Glycerin, light texture", "A plain, dependable lotion for face and body.", "Smooth over slightly damp skin after a bath."],
  ["cetaphil-body-cream", "Cetaphil", "Body Cream", "450 g", "moisture", ["dry", "sensitive"], "Sweet almond oil, glycerin", "A thick cream for very dry skin in winter.", "Smooth over slightly damp skin after a bath."],
  ["simple-light-moisturiser", "Simple", "Hydrating Light Moisturiser", "125 ml", "moisture", ["oily", "sensitive"], "Vitamin B5 and E, no added perfume", "A first moisturiser for teenagers and oily skin.", "A small amount on clean skin, morning and night."],
  ["ordinary-nmf", "The Ordinary", "Natural Moisturizing Factors + HA", "30 ml", "moisture", ["dry"], "Amino acids, hyaluronic acid", "A simple cream that sits well under sunscreen.", "After serum, morning and night."],
  ["nivea-creme", "NIVEA", "Creme", "Several sizes", "moisture", ["dry"], "Thick, classic cream", "The blue tin every family knows. Best for hands, elbows and feet.", "Smooth over slightly damp skin after a bath."],
  ["ordinary-primer", "The Ordinary", "High-Adherence Silicone Primer", "30 ml", "makeup", ["event"], "Silicone base", "Smooths the skin so foundation goes on evenly.", "A thin layer after sunscreen, before foundation."],
  ["maybelline-dewy", "Maybelline New York", "Fit Me Luminous + Smooth Foundation", "30 ml", "makeup", ["event", "dry"], "Light to medium cover", "The Fit Me for normal and dry skin, with a soft glow.", "Match the shade to your jaw in daylight. Blend with a damp sponge."],
  ["maybelline-eraser", "Maybelline New York", "Instant Anti-Age Eraser Concealer", "6.8 ml", "makeup", ["event", "dull"], "Sponge tip", "The sponge-tip concealer for dark circles before a photo.", "Twist, dab under the eye and blend. Wash the sponge often."],
  ["maybelline-vinyl-ink", "Maybelline New York", "SuperStay Vinyl Ink Liquid Lipstick", "4.2 ml", "makeup", ["event"], "Shiny, long-wearing colour", "Shine that stays through a wedding meal.", "Shake for five seconds, apply one coat and let it dry."],
  ["maybelline-falsies", "Maybelline New York", "Volum' Express The Falsies Mascara", "7.5 ml", "makeup", ["event"], "Curved spoon brush", "Full, dark lashes for evening makeup.", "Wiggle from root to tip. Remove with an oil cleanser."],
  ["maybelline-precise-liner", "Maybelline New York", "Master Precise Liquid Eyeliner", "1 ml", "makeup", ["event"], "Fine felt tip", "A pen liner for a thin, sharp wing.", "Shake, then draw a thin line. Let it dry before you blink hard."],
  ["maybelline-tattoo-liner", "Maybelline New York", "Tattoo Studio Liquid Eyeliner", "1 ml", "makeup", ["event", "sweat"], "Long-wearing colour", "For long days when kajal would run.", "Shake, then draw a thin line. Let it dry before you blink hard."],
  ["essence-i-love-extreme", "essence", "I Love Extreme Volume Mascara", "12 ml", "makeup", ["event"], "Large volume brush", "A budget mascara with a lot of drama.", "Wiggle from root to tip. Remove with an oil cleanser."],
  ["essence-brow", "essence", "Make Me Brow Eyebrow Gel Mascara", "3.8 ml", "makeup", ["event"], "Tinted brow gel", "Colours and holds brows in one step.", "Brush upward in short strokes."],
  ["nyx-epic-wear", "NYX Professional Makeup", "Epic Wear Liquid Liner", "3.5 ml", "makeup", ["event", "sweat"], "Brush tip, waterproof colour", "A brush-tip liner for strong, dark lines.", "Shake, then draw a thin line. Let it dry before you blink hard."],
  ["nyx-soft-matte", "NYX Professional Makeup", "Soft Matte Lip Cream", "8 ml", "makeup", ["event"], "Creamy matte colour", "A light lip cream that feels softer than a hard matte.", "Line the edge first, then fill in. Let it set for a minute."],
  ["nyx-lip-iv", "NYX Professional Makeup", "Lip I.V. Hydrating Gloss Stain", "Full size", "makeup", ["event", "dry"], "Gloss that leaves a stain", "Shiny first, then a soft tint after the gloss wears off.", "Line the edge first, then fill in. Let it set for a minute."],
  ["nyx-cant-stop", "NYX Professional Makeup", "Can't Stop Won't Stop Full Coverage Foundation", "30 ml", "makeup", ["event", "oily"], "Matte, full cover", "For heavy party makeup and hot halls.", "Start with one pump. Match the shade in daylight."],
  ["nyx-hd-concealer", "NYX Professional Makeup", "HD Photogenic Concealer Wand", "3 g", "makeup", ["event", "dull"], "Medium cover", "Covers marks without looking thick on camera.", "Dab, wait a few seconds, then blend the edges."],
  ["tresemme-moisture", "TRESemmé", "Luxurious Moisture Shampoo", "100 ml", "hair", ["hair"], "Vitamin E", "A travel bottle for dry hair.", "Massage into a wet scalp, leave for two minutes and rinse."],
  ["dove-conditioner", "Dove", "Intensive Repair Conditioner", "Several sizes", "hair", ["hair"], "Keratin actives", "Softens rough ends after shampoo.", "From mid-length to ends. Leave for a minute, then rinse."],
  ["head-shoulders-citrus", "Head & Shoulders", "Citrus Fresh Anti-Dandruff Shampoo", "Several sizes", "hair", ["hair"], "Fresh citrus scent", "The anti-dandruff shampoo for oily scalps.", "Massage into a wet scalp, leave for two minutes and rinse."],
  ["vaseline-aloe-soothe", "Vaseline", "Intensive Care Aloe Soothe Lotion", "400 ml", "body", ["dry", "sunny"], "Aloe, petroleum jelly droplets", "A cool, light lotion for summer.", "Smooth over slightly damp skin after a bath."],
  ["vaseline-essential-healing", "Vaseline", "Intensive Care Essential Healing Lotion", "400 ml", "body", ["dry"], "Oat extract, petroleum jelly droplets", "For ashy legs and dry arms in winter.", "Smooth over slightly damp skin after a bath."],
  ["vaseline-cocoa-glow", "Vaseline", "Intensive Care Cocoa Glow Lotion", "Several sizes", "body", ["dry", "dull"], "Cocoa butter", "Warm cocoa scent and a soft shine on the skin.", "Smooth over slightly damp skin after a bath."],
  ["vaseline-healthy-hands", "Vaseline", "Healthy Hands Stronger Nails Lotion", "Several sizes", "body", ["dry"], "Keratin", "A hand lotion for people who wash dishes or hands all day.", "After every hand wash."],
  ["vaseline-rosy-lips", "Vaseline", "Rosy Lips Lip Therapy", "7 g", "body", ["dry"], "Petroleum jelly, rose and almond oil", "A tiny pot with a light pink tint.", "Swipe on when lips feel dry, and again before bed."],
  ["vaseline-aloe-tin", "Vaseline", "Aloe Vera Lip Therapy Tin", "20 g", "body", ["dry"], "Petroleum jelly, aloe", "The green pocket tin.", "Swipe on when lips feel dry, and again before bed."],
  ["lagirl-lip-scrub", "L.A. Girl", "Sweet Lip Scrub", "Small jar", "body", ["dry", "event"], "Sugar", "Smooths flaky lips before a matte lipstick.", "Rub gently for a few seconds, wipe off and add balm."],
  ["neutrogena-lip-care", "Neutrogena", "Norwegian Formula Lipcare", "4.8 g", "body", ["dry"], "Glycerin", "For dry, chapped lips in cold or air-conditioned rooms.", "Swipe on when lips feel dry, and again before bed."],
  ["nivea-body-milk", "NIVEA", "Nourishing Body Milk", "400 ml", "body", ["dry"], "Almond oil", "A rich body milk for winter skin.", "Smooth over slightly damp skin after a bath."],
  ["dove-body-wash", "Dove", "Reviving Body Wash, Pomegranate", "Several sizes", "body", ["dry"], "Pomegranate and hibiscus scent", "A creamy shower wash in place of bar soap.", "Lather on wet skin and rinse."],
  ["dove-deo", "Dove", "Original Antiperspirant Spray", "Several sizes", "body", ["sweat"], "Quarter moisturising cream", "A soft scent that does not fight your perfume.", "Hold 15 cm away and spray on dry underarms."],
  ["nivea-men-bw-rollon", "NIVEA MEN", "Black & White Invisible Roll-On", "50 ml", "men", ["sweat"], "Anti-stain formula", "Helps avoid yellow marks on white shirts.", "Roll on clean, dry underarms and let it dry before dressing."],
  ["nivea-men-balm", "NIVEA MEN", "Sensitive After Shave Balm", "100 ml", "men", ["sensitive"], "Chamomile, vitamin E, no alcohol sting", "For skin that burns after shaving.", "Pat on after shaving. Do not rub."],
  ["dove-men-wash", "Dove Men+Care", "Clean Comfort Body and Face Wash", "Several sizes", "men", ["dry", "sweat"], "MicroMoisture", "One wash for body and face after a long day.", "Lather on wet skin and rinse."],
  ["gillette-fusion", "Gillette", "Fusion5 Blades", "5 cartridges", "men", ["sensitive"], "Five blades, precision trimmer", "For people who shave most days.", "Rinse after every stroke. Change the blade when it starts to pull."],
  ["king-c-gillette", "King C. Gillette", "Beard & Face Wash", "350 ml", "men", ["oily", "sweat"], "Argan oil and avocado oil", "Cleans the beard and the skin under it.", "Work into a wet beard with your fingertips and rinse."],
];

/** Taka. Middle of the prices found in several Bangladeshi shops. */
const MARKET_PRICES: Record<string, number> = {
  "boj-relief-sun": 1550,
  "cetaphil-oily": 1725,
  "cetaphil-lotion": 1650,
  "cerave-hydrating": 2150,
  "ordinary-caffeine": 1700,
  "ordinary-nmf": 1550,
  "nivea-men-balm": 520,
  "lakme-sun-expert": 1200,
  "maybelline-vinyl-ink": 1550,
  "vaseline-aloe-soothe": 1070,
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

/** Real pack photos in public/images/beauty, with the barcode of the Open Beauty Facts entry they come from. */
const PACK_PHOTOS: Record<string, string> = {
  "anua-heartleaf-foam": "8809640735622",
  "anua-heartleaf-toner": "8809640736025",
  "axisy-dark-spot": "8809657114960",
  "biore-aqua-rich": "5017634275952",
  "boj-glow-serum": "8809657114960",
  "boj-relief-sun": "8809782555508",
  "boj-revive-eye": "8809738316146",
  "cerave-cream": "3606000537422",
  "cerave-daily-lotion": "3606000534797",
  "cerave-foaming": "3696000556523",
  "cerave-hydrating": "3606000537675",
  "cerave-pm-lotion": "3606000537453",
  "cerave-sa-cream": "3606000537583",
  "cetaphil-body-cream": "5020465201687",
  "cetaphil-daily-cleanser": "3499320014519",
  "cetaphil-gentle": "3499320015431",
  "cetaphil-lotion": "0772618078008",
  "cetaphil-oily": "8906005275189",
  "clear-men-shampoo": "6130601012172",
  "cosrx-aloe-sun": "8809598454354",
  "cosrx-bha": "8809416470054",
  "cosrx-hyaluronic-cleanser": "8809598451926",
  "cosrx-low-ph": "0021599190200",
  "cosrx-salicylic-cleanser": "8809416471112",
  "dermaco-aqua-gel": "8906087775713",
  "dermaco-sali-serum": "8904417306521",
  "dove-bar": "8720181481239",
  "dove-body-wash": "8717163762028",
  "dove-conditioner": "8712561571333",
  "dove-deo": "8690637628856",
  "dove-men-wash": "0011111014121",
  "essence-brow": "4250947528426",
  "essence-i-love-extreme": "4250338487516",
  "essence-lash-princess": "4059729207241",
  "garnier-men-acno": "8992304039607",
  "garnier-micellar": "3600541361348",
  "gillette-fusion": "7702018441372",
  "gillette-mach3": "3014260274924",
  "head-shoulders-citrus": "4084500495838",
  "head-shoulders-menthol": "4084500495920",
  "heimish-all-clean": "8809481760678",
  "himalaya-neem": "8901138512811",
  "illiyoon-ceramide": "8809925134911",
  "king-c-gillette": "8001841705637",
  "lagirl-lip-scrub": "0081555355258",
  "lagirl-pro-conceal": "0081555969837",
  "lakme-sun-expert": "8901030978784",
  "laneige-lip-mask": "8809643053273",
  "livon-serum": "8901088200073",
  "loreal-extraordinary-oil": "3600522263685",
  "maybelline-concealer": "30096608",
  "maybelline-dewy": "3600530746507",
  "maybelline-eraser": "3600530733859",
  "maybelline-falsies": "0041554217964",
  "maybelline-fit-me": "3600531324506",
  "maybelline-matte-ink": "3600531469498",
  "maybelline-precise-liner": "3600530730308",
  "maybelline-sky-high": "30166967",
  "maybelline-tattoo-liner": "0041554578805",
  "maybelline-vinyl-ink": "30148093",
  "mielle-rosemary": "0850001265461",
  "missha-rice-mask": "8809581454804",
  "neutrogena-hydro-boost": "3574661309736",
  "neutrogena-hydro-cleanser": "3574661311234",
  "neutrogena-lip-care": "3574660085563",
  "nivea-body-milk": "4005808093014",
  "nivea-creme": "4005800001192",
  "nivea-men-balm": "4005808221929",
  "nivea-men-bw-rollon": "42345503",
  "nivea-men-coolkick": "42449126",
  "nivea-men-creme": "7501054526490",
  "nivea-men-deep": "6001051002818",
  "nivea-pearl-rollon": "4005808257669",
  "nivea-soft": "42429784",
  "nyx-cant-stop": "0800897157210",
  "nyx-epic-wear": "0800897197148",
  "nyx-hd-concealer": "0800897123277",
  "nyx-lip-iv": "0800897267049",
  "nyx-setting-spray": "0800897813710",
  "nyx-soft-matte": "0800897142926",
  "ordinary-caffeine": "0769915195712",
  "ordinary-ha": "0769915194982",
  "ordinary-niacinamide": "0769915195958",
  "ordinary-nmf": "0769915190731",
  "ordinary-primer": "0769915190762",
  "ordinary-rosehip": "0769915190342",
  "ordinary-squalane-cleanser": "0769915194791",
  "parachute-coconut": "8901088150729",
  "ponds-super-light-gel": "8901030883255",
  "romand-juicy-tint": "8809625242732",
  "round-lab-birch-sun": "8809782551814",
  "setwet-gel": "8901088069724",
  "simple-facial-wash": "50052806",
  "simple-light-moisturiser": "50052790",
  "simple-micellar-gel": "8710908710773",
  "simple-purifying-gel": "8710447474419",
  "skin-aqua-tone-up": "4987241157754",
  "skin1004-ampoule": "8809576260601",
  "skin1004-water-fit-sun": "8809913830450",
  "stives-apricot": "5012254050125",
  "streax-serum": "8901247575882",
  "tresemme-keratin": "8710447224342",
  "tresemme-moisture": "50398997",
  "vaseline-aloe-soothe": "8712561482318",
  "vaseline-aloe-tin": "8717163561096",
  "vaseline-cocoa-glow": "8901030912344",
  "vaseline-essential-healing": "8712561484398",
  "vaseline-gluta-hya": "8851932473446",
  "vaseline-healthy-hands": "8712561485548",
  "vaseline-jelly": "5000262128479",
  "vaseline-rosy-lips": "8801619052037",
};

/** Official photos from the brand's own site, with the product page to credit. The brand owns them: remove one if its brand asks. */
const BRAND_PHOTOS: Record<string, string> = {
  "cosrx-snail-96": "https://www.cosrx.com/products/advanced-snail-96-mucin-power-essence-new-original",
  "cosrx-snail-92": "https://www.cosrx.com/products/advanced-snail-92-all-in-one-cream",
  "cosrx-pimple-patch": "https://www.cosrx.com/products/acne-pimple-master-patch",
  "anua-niacinamide-txa": "https://anua.com/products/niacinamide-10-txa-4-serum-2",
  "somebymi-miracle-toner": "https://en.somebymi.com/product/aha-bha-pha-30-days-miracle-toner-150ml/73/",
  "missha-sun-milk": "https://missha.com/en/skincare/product_detail?prdmCd=979",
  "maybelline-colossal": "https://www.maybelline.co.in/all-products/eyes/kajal/colossal-kajal",
  "lakme-eyeconic": "https://www.lakmeindia.com/products/lakme-9-to-5-eyeconic-kajal",
  "rimmel-stay-matte": "https://www.rimmellondon.com/en-gb/face/powders/stay-matte-pressed-powder",
  "lafz-onion-oil": "https://lafz.com/products/onion-seed-hair-oil-100ml",
  "meril-jelly": "https://squaretoiletries.com/",
  "gatsby-moving-rubber": "https://www.gatsbyglobal.com/en/product/moving-rubber/index.html",
};

const PHOTO_SOURCES = { ...PACK_PHOTOS, ...BRAND_PHOTOS };

export const BEAUTY_PRODUCTS: BeautyProduct[] = ROWS.map(([slug, brand, name, size, category, needs, key, about, use, care]) => ({
  slug, brand, name, size, category, needs, key, about, use, care, price: MARKET_PRICES[slug],
  ...(PHOTO_SOURCES[slug] ? { imageUrl: `/images/beauty/${slug}.webp`, photoSource: PHOTO_SOURCES[slug] } : {}),
}));
