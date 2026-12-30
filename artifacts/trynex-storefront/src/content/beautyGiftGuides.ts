import { FACTS } from "./businessFacts";
import { makeGuide, type GuideDraft } from "./groupOrderGuides";

const ART = "/images/guides/";
const PHOTO = "/assets/products/optimized/";
const BEAUTY: [string, string] = ["Browse beauty and personal care", "/beauty"];
const HAMPERS: [string, string] = ["See gift hampers", "/hampers"];
const BULK: [string, string] = ["Plan a bulk order", "/bulk-orders"];
const GIFT_NOTE = "Looking for a present as well? A [custom mug](/custom-mugs-bangladesh) with a name or photo fits in the same parcel.";

const DRAFTS: GuideDraft[] = [
  {
    slug: "fake-cosmetics-check-bangladesh",
    title: "How to Spot Fake Cosmetics in Bangladesh Before You Pay",
    description: "Eight checks for fake skincare and makeup in Bangladesh: batch codes, seals, price, smell and the photos to ask an online seller for.",
    excerpt: "A copied box is easy to make. These eight checks catch most of them, and six work before you pay.",
    category: "Beauty", cover: `${ART}beauty-serum.jpg`, shop: "mugs", links: [BEAUTY],
    contentMarkdown: `A fake lipstick is a disappointment. A fake serum can be a skin problem. The good news is that copies usually fail on small, boring details.

## Before you pay

1. **Ask for a photo of the real pack**, not the brand’s own picture. Ask for today’s date on a piece of paper beside it.
2. **Compare the batch code.** The code on the box and the code on the tube should match. A seller with the product in hand can show both in one photo.
3. **Look for the expiry or production date.** Korean packs often print a date with the word EXP or with Korean text for “until”. Missing or scratched dates are a reason to stop.
4. **Be careful with a very low price.** Import cost, courier and tax exist for everybody. A price far below other shops needs an explanation.
5. **Read the spelling.** Fakes love small mistakes in long ingredient lists.
6. **Ask what happens if it is wrong.** A clear answer matters more than the word “authentic” in a post.

## When it arrives

7. **Check the seal** before you open it, and film the opening.
8. **Trust your nose.** A strong perfume in a product that is sold as fragrance-free is a warning.

## If you already used it

Stop at once if you feel burning, swelling or see a rash. Wash with plain water, keep the pack and see a doctor if it does not calm down.

## How we handle it

On our [beauty page](/beauty) you can add products to a list and ask for today’s price. You can also ask for a photo with the batch and expiry before you pay. Please do ask. It is a normal question.`,
    faqs: [
      ["Is a barcode enough to prove a product is genuine?", "No. Barcodes are easy to copy. A matching batch code on the box and the product, a clear expiry date and an intact seal tell you more."],
      ["Should I buy a half-price serum from a live sale?", "Ask for the batch and expiry photo first. Sometimes a low price means the product expires soon, and sometimes it means the product is not real."],
      ["Can I return cosmetics after opening them?", "Opened cosmetics usually cannot be resold, so check the seal, name and date before you open the pack. If something is wrong, tell us within 3–4 days with photos."],
    ],
  },
  {
    slug: "sunscreen-guide-bangladesh-weather",
    title: "Choosing a Sunscreen for Bangladesh Heat and Humidity",
    description: "What SPF and PA mean, how much sunscreen to use, and which textures suit oily, dry or sensitive skin in the humid weather of Bangladesh.",
    excerpt: "The best sunscreen is the one you will still be wearing at two in the afternoon.",
    category: "Beauty", cover: `${ART}beauty-sun.jpg`, shop: "caps", links: [BEAUTY, ["Custom caps for sunny days", "/custom-cap-bangladesh"]],
    contentMarkdown: `Most people here do not dislike sunscreen. They dislike feeling sticky. So start with texture, then look at the numbers.

## The two numbers

- **SPF** is about UVB, the rays that burn. SPF 50 filters slightly more than SPF 30. Both need a proper amount.
- **PA** is about UVA, which reaches you through clouds and windows. More plus signs mean more protection. PA++++ is the highest mark.

## Match the texture to your skin

**Oily or sweaty:** look for the words gel, watery or sun serum. Bioré UV Aqua Rich and SKIN1004 Water-Fit Sun Serum are well-known examples.

**Dry:** a cream or essence with humectants feels better by noon. Beauty of Joseon Relief Sun and Round Lab Birch Juice are in this group.

**Easily irritated:** choose a simple formula, avoid strong perfume and test it behind the ear.

**With makeup:** let sunscreen settle for five minutes before foundation.

## How much is enough?

Squeeze a line along two fingers. That is the amount for face and neck. Half the amount gives you far less than half of the protection written on the pack.

## When to apply it again

Every two hours outdoors, and after heavy sweating or a swim. On an office day, once in the morning and once before you go out in the afternoon is a realistic habit.

## Do not forget

Ears, the back of the neck and the hands on a motorbike. A cap, an umbrella and shade are part of sun protection too.

You will find seven popular sunscreens on our [beauty page](/beauty?item=boj-relief-sun), with size and texture for each.`,
    faqs: [
      ["Is SPF 50 better than SPF 30?", "It filters a little more UVB, but the amount you apply matters more. A generous layer of SPF 30 protects better than a thin layer of SPF 50."],
      ["Do I need sunscreen on a cloudy day?", "Yes, if you spend time outside. UVA passes through clouds, so the light can still affect your skin."],
      ["Will sunscreen make my skin darker?", "Some formulas look grey or shiny on deeper skin tones, which is a colour effect that washes off. Try another texture if yours looks wrong."],
    ],
  },
  {
    slug: "beginner-skincare-routine-bangladesh",
    title: "A Three-Step Skincare Routine for Complete Beginners",
    description: "Start skincare with only three products: cleanser, moisturiser and sunscreen. A simple four-week plan for beginners in Bangladesh.",
    excerpt: "Ten steps sell more bottles. Three steps are what most people keep doing.",
    category: "Beauty", cover: `${ART}beauty-cleanser.jpg`, shop: "mugs", links: [BEAUTY],
    contentMarkdown: `If you have never followed a routine, do not start with a serum. Start with a habit.

## Morning

1. Rinse your face with water, or use a gentle cleanser if your skin is oily.
2. Moisturiser, a small amount.
3. Sunscreen, two finger lengths.

## Night

1. Cleanser. If you wore makeup or a heavy sunscreen, use a balm or micellar water first.
2. Moisturiser, a little more than in the morning.

That is all for now.

## The four-week plan

- **Week 1:** do only this. Skin may feel different because you are washing it regularly.
- **Week 2:** look for tightness after washing. If you feel it, your cleanser is too strong.
- **Week 3:** take a photo in the same light as on day one.
- **Week 4:** decide on one problem, such as shine, dryness or dark marks. Then add one product for that problem.

## Choosing your first three

Ordinary, easy-to-find products are perfect. Simple, Cetaphil and CeraVe make plain cleansers. NIVEA Soft and Pond’s Super Light Gel are inexpensive moisturisers. For the sunscreen, read our [sunscreen guide](/blog/sunscreen-guide-bangladesh-weather).

## Four common mistakes

- Adding three new products in one week, so you cannot tell which one caused a reaction
- Scrubbing every day
- Using lemon, toothpaste or baking soda on the face
- Stopping sunscreen because it is winter

You can filter products by what your skin needs on the [beauty page](/beauty).`,
    faqs: [
      ["How long until I see a difference?", "Comfort often improves within days. Marks and uneven tone take weeks or months, and some do not disappear completely."],
      ["Do men need a different routine?", "No. The same three steps work. If you shave, use the moisturiser after shaving and wait until the skin is calm before trying acids."],
      ["Do I need a toner?", "No. A toner can feel nice, but a beginner can skip it without missing anything important."],
    ],
  },
  {
    slug: "oily-skin-routine-humid-weather",
    title: "Oily Skin in Humid Weather: What Helps and What Makes It Worse",
    description: "A practical routine for oily, breakout-prone skin in humid Bangladesh, with advice on cleansers, niacinamide, BHA and light moisturisers.",
    excerpt: "Washing five times a day is not the answer. It is often part of the problem.",
    category: "Beauty", cover: `${ART}beauty-serum.jpg`, shop: "t-shirts", links: [BEAUTY],
    contentMarkdown: `Heat makes oil flow faster and humidity stops sweat from drying. You cannot switch that off. You can stop fighting your skin in ways that irritate it.

## What makes it worse

- Washing with harsh soap again and again
- Skipping moisturiser because the face already shines
- Heavy hair oil that runs onto the forehead at night
- Touching and squeezing spots
- A pillowcase or helmet liner that is never washed

## A routine that respects your skin

**Morning:** gentle gel cleanser, light gel moisturiser, watery sunscreen.

**Afternoon:** press a tissue on the T-zone. Do not wash again unless you were sweating heavily.

**Night:** cleanser, then one active product, then moisturiser.

## Pick one active, not three

1. **Niacinamide** suits most people and helps with shine.
2. **BHA (salicylic acid or betaine salicylate)** works inside clogged pores. Use it two evenings a week at first.
3. **Pimple patches** are for one spot that you cannot stop touching.

Do not use an acid toner, an acid cleanser and an acid liquid on the same evening.

## Clothes matter too

Back and chest breakouts often follow hours in a damp shirt. Change after sport and choose breathable cotton. Our [custom T-shirts](/custom-tshirt-bangladesh) come in 100% cotton.

## When to see a doctor

Large, painful bumps, scars or spots that spread quickly need a dermatologist. No cosmetic can replace that. For everyday shine and blackheads, choose “Oily or breakout-prone skin” on our [beauty page](/beauty).`,
    faqs: [
      ["Should oily skin use moisturiser?", "Yes. Use a light gel. When skin is stripped and dry, it feels uncomfortable and you may be tempted to wash or scrub too much."],
      ["Can I use niacinamide and BHA together?", "Many people do, but add one first and wait two weeks. If your skin stings, reduce how often you use them."],
      ["Does chocolate cause pimples?", "The evidence is mixed and differs from person to person. Keep a short diary if you suspect a food, instead of cutting out everything at once."],
    ],
  },
  {
    slug: "mercury-whitening-cream-warning",
    title: "Whitening Creams and Mercury: What Every Buyer Should Know",
    description: "Several whitening creams sold in Bangladesh were banned for mercury. Learn the warning signs, the health risk and safer ways to care for skin tone.",
    excerpt: "If a cream changes your face in seven days, ask what is inside it.",
    category: "Beauty", cover: `${ART}beauty-cream.jpg`, shop: "mugs", links: [BEAUTY, ["Check for fake cosmetics", "/blog/fake-cosmetics-check-bangladesh"]],
    contentMarkdown: `Bangladesh’s standards authority, BSTI, has banned a number of skin-whitening creams after tests found dangerous mercury levels. Newspapers have reported since then that some of them can still be found in shops and online. We do not sell them, and we want you to know why.

## Why mercury is used

Mercury stops skin from making pigment, so the face looks lighter quickly. That speed is what sells the cream. Mercury also passes through the skin into the body.

## What it can do

Health agencies link mercury in creams to skin rashes, discolouration, kidney damage and effects on the nervous system. It can also reach children and family members through towels, hands and contact, and it is a particular risk in pregnancy.

## Warning signs on the pack

- “Whitening in 7 days” or a similar promise
- No ingredient list, or one you cannot read
- No importer, address or expiry date
- Advice to avoid contact with silver, gold or jewellery
- A grey or greenish cream with a metallic smell
- The words mercurous chloride, calomel, mercuric or mercurio

## If you are using one

Stop, wash your hands and close the jar in a bag. Tell a doctor what you used and for how long. Skin can darken or break out after you stop, so medical advice helps.

## What is reasonable to expect

Sunscreen every day stops marks from getting darker. Ingredients such as niacinamide or tranexamic acid can help uneven tone slowly. None of them changes your natural colour, and your natural colour does not need correcting.

Our [beauty page](/beauty) has no whitening creams.`,
    faqs: [
      ["Are all brightening products dangerous?", "No. Many use ingredients such as niacinamide or vitamin C and are sold by known brands with full ingredient lists. The danger is hidden mercury, strong steroids or hydroquinone in unregulated creams."],
      ["How can I know if a cream contains mercury?", "You cannot see it. Only a laboratory test is certain. Missing ingredients and very fast results are strong reasons to avoid a product."],
      ["Where can I check the banned list?", "Look at notices from BSTI and the drug administration, because lists are updated. If you are not sure about a product, do not use it."],
    ],
  },
  {
    slug: "mens-grooming-basics-bangladesh",
    title: "Men’s Grooming Basics: Five Products and Ten Minutes",
    description: "A no-fuss grooming routine for men in Bangladesh covering face wash, sunscreen, shaving, hair styling and sweat, with product types to look for.",
    excerpt: "You do not need a shelf. You need five things and a habit.",
    category: "Beauty", cover: `${ART}beauty-men.jpg`, shop: "caps", links: [BEAUTY, ["His Birthday Kit hamper", "/hampers"]],
    contentMarkdown: `Dust, helmets, heat and long commutes. Most grooming advice is written for another climate. This is written for ours.

## The five products

1. **Face wash.** A gel or charcoal type if you are oily, a creamy one if you feel tight.
2. **Sunscreen.** Choose a gel that does not turn white in your beard.
3. **Light moisturiser.** After shaving and before bed.
4. **Roll-on.** On clean, dry underarms, not on top of old sweat.
5. **One hair product.** Wax for short and textured, gel for neat and wet-looking, a drop of serum for longer hair.

## The ten minutes

**Morning, six minutes:** wash, moisturiser if needed, sunscreen, roll-on, hair.

**Night, four minutes:** wash your face, brush your teeth, moisturiser. Wash styling wax out of your hair.

## Shaving without the bumps

- Shave after a warm shower, when hair is soft.
- Go with the direction of growth first.
- Rinse the blade after every two strokes.
- Change the blade when it pulls. A dull blade causes more cuts than a sharp one.
- Finish with cool water and a plain moisturiser.

## Beard and helmet

Wash the beard with a mild shampoo twice a week. Clean your helmet liner once a month. It touches your forehead every day.

## The finishing part

A clean, well-fitting T-shirt does more than any perfume. If you have a team or a shop, a [custom cap or T-shirt](/bulk-orders) makes everyone look organised.

Choose “Men’s grooming” on the [beauty page](/beauty) to compare the usual names.`,
    faqs: [
      ["Can I use my sister’s face wash?", "Yes. Skin type matters, not the picture on the pack. Oily skin needs a gel for anyone, and dry skin needs something creamier."],
      ["Wax or gel?", "Wax gives texture and can be restyled. Gel holds a shape and dries firm. In the rainy season, use less of either."],
      ["How do I stop razor bumps?", "Shave with the grain, use a sharp blade and avoid pressing hard. If the bumps are painful or keep coming back, a dermatologist can help."],
    ],
  },
  {
    slug: "winter-dry-skin-bangladesh",
    title: "Dry Skin in the Bangladeshi Winter: A Simple Repair Plan",
    description: "Cracked lips, tight cheeks and rough heels in winter? A simple plan for dry skin in Bangladesh, from shower habits to creams and lip masks.",
    excerpt: "Most winter dryness starts in the bathroom, not in the cream jar.",
    category: "Beauty", cover: `${ART}beauty-cream.jpg`, shop: "hoodies", links: [BEAUTY, ["Custom hoodies for winter", "/custom-hoodie-bangladesh"]],
    contentMarkdown: `Between December and February the air holds less water, and a hot bucket bath feels wonderful. That bath is the main reason your legs look dusty by evening.

## Change the bath first

- Warm water, not hot
- Five to ten minutes
- Soap only where you need it: underarms, feet and groin
- Pat dry, do not rub

## The three-minute rule

Put cream on within three minutes, while your skin is still damp. The cream traps that water. On dry skin the same cream does much less.

## What to use where

**Face:** a cream with ceramides, glycerin or hyaluronic acid.

**Arms and legs:** a body lotion in the morning, a thicker cream at night.

**Heels and elbows:** petroleum jelly over damp skin, then cotton socks.

**Lips:** stop licking them. Use a plain balm in the day and a thicker layer at night.

**Hands:** cream after every wash, especially after dishwashing.

## Clothes against dry skin

Wool can scratch. Wear a cotton T-shirt under it. A soft [hoodie](/custom-hoodie-bangladesh) over cotton is warm without the itch.

## Do not stop these

Sunscreen, water and a gentle cleanser. Winter sun is pleasant, so people sit in it for hours.

## When it is more than dryness

Red, cracked, itchy patches that return in the same place can be eczema. A doctor can treat that, and cream alone often cannot.

Choose “Dry or tight skin” on the [beauty page](/beauty) to see creams, lip care and gentle cleansers together.`,
    faqs: [
      ["Is petroleum jelly safe for the face?", "For most people, a thin layer on dry areas is fine. If you get clogged pores easily, keep it to the lips and very dry patches."],
      ["Should I drink more water for dry skin?", "Drink normally and do not forget water in winter. Extra glasses alone will not repair dry skin, so use cream as well."],
      ["Which is better, lotion or cream?", "Lotion spreads easily and suits daytime. Cream is thicker and usually helps very dry skin more, especially at night."],
    ],
  },
  {
    slug: "holud-wedding-makeup-long-lasting",
    title: "Holud and Wedding Makeup That Survives Heat and Dancing",
    description: "Keep makeup fresh through a holud or wedding in Bangladesh: skin prep, thin layers, setting spray, waterproof eyes and a small touch-up bag.",
    excerpt: "Lasting makeup is mostly preparation and thin layers. The spray at the end is only the last ten percent.",
    category: "Beauty", cover: `${ART}beauty-makeup.jpg`, shop: "t-shirts", links: [BEAUTY, ["Bride-to-Be hamper", "/hampers"]],
    contentMarkdown: `Strong lights, a crowded room, tears, and then somebody starts the music. Prepare for that evening, not for a photograph in a studio.

## Two weeks before

Do a full trial. Wear it for five hours. Do not try a new facial, peel or whitening product in these two weeks.

## On the day

1. **Light skincare.** A thin moisturiser, then wait ten minutes. Too much cream makes foundation slide.
2. **Primer only where you need it,** usually the nose and forehead.
3. **Foundation in thin layers.** Two thin layers last longer than one thick layer.
4. **Correct dark circles** with a small amount of orange corrector before concealer.
5. **Press powder in** with a puff. Do not sweep it.
6. **Setting spray,** arm’s length, four sprays. Let it dry before you smile.

## Eyes and lips

Use a waterproof mascara and a smudge-resistant kajal. For lips, a liquid matte colour stays through dinner. Apply one thin coat and let it dry completely.

## Colour under yellow light

Holud decoration and warm bulbs make skin look more yellow. Test your base under similar light. Coral, berry and brick red usually look alive. Very pale nude can disappear.

## The small bag

Blotting tissue, pressed powder, your lipstick, cotton buds, safety pins and two pain-relief tablets if you normally use them.

## For the getting-ready photos

Matching T-shirts for the bride and her friends keep makeup off the sari blouse and look lovely in pictures. Order [one piece or a full set](/custom-tshirt-bangladesh).

## Take it off

However late it is. Balm first, then face wash, then moisturiser.`,
    faqs: [
      ["How do I stop foundation from separating?", "Use less skincare and wait before applying it. Mixing a silicone primer with a very watery foundation can also cause it, so test the pair first."],
      ["Is waterproof makeup bad for the skin?", "Not if you remove it properly. Use an oil or balm cleanser and do not scrub the eye area."],
      ["What if I have a pimple on the day?", "Do not squeeze it. Use a cold cloth for a few minutes, then a small amount of concealer and powder on top."],
    ],
  },
  {
    slug: "hair-care-humidity-bangladesh",
    title: "Frizzy, Oily, Falling: Hair Care for a Humid Climate",
    description: "Manage frizz, an oily scalp and everyday hair fall in humid Bangladesh, with advice on washing, oiling, serums and when to see a doctor.",
    excerpt: "Treat the scalp like skin and the ends like fabric. Most hair advice becomes simpler after that.",
    category: "Beauty", cover: `${ART}beauty-hair.jpg`, shop: "caps", links: [BEAUTY],
    contentMarkdown: `Hair at the root is new. Hair at the ends may be three years old. They need different care, but many people put the same product everywhere.

## Washing

- Shampoo the **scalp** only. The foam cleans the lengths when you rinse.
- Conditioner goes on the **lengths** only.
- Oily scalp in summer: every day or every second day is fine.
- After swimming or heavy sweating, rinse the same day.

## Oiling without the grease

Oil can protect hair from swelling in the wash. Use a small amount, one to two hours before shampoo. Leaving heavy oil for days traps dust and can annoy an itchy scalp.

Rosemary oil is popular at the moment. If you try it, choose a ready-made diluted product and test it first. Pure essential oil can burn.

## Frizz

Frizz is hair pulling water from the air. Slow it down:

1. Squeeze with a cotton T-shirt instead of rubbing with a towel.
2. Two or three drops of serum on damp ends.
3. Do not brush curly hair when it is dry.

## Hair fall

Losing up to about a hundred hairs a day is usually normal. See a doctor if you notice bald patches, a widening parting or sudden shedding after illness, childbirth or a strict diet. Low iron and thyroid problems are common reasons, and no oil can fix them.

## Dandruff

Leave an anti-dandruff shampoo on for a full minute. Use it twice a week, and an ordinary one on other days.

Hair oils, serums and shampoos are grouped under “Hair” on the [beauty page](/beauty). ${GIFT_NOTE}`,
    faqs: [
      ["Does cutting hair make it grow faster?", "No. It removes split ends, so hair looks fuller and breaks less. Growth happens at the root."],
      ["Can I use serum every day?", "Yes, in small amounts on the lengths. Wash it out regularly so it does not build up."],
      ["Does a cap cause hair loss?", "A clean, comfortable cap does not cause ordinary hair loss. Very tight headwear and a dirty lining can irritate the scalp, so wash it."],
    ],
  },
  {
    slug: "skincare-bangla-guide",
    title: "ত্বকের যত্ন শুরু করুন মাত্র তিনটি পণ্য দিয়ে",
    description: "নতুনদের জন্য সহজ স্কিন কেয়ার: ক্লিনজার, ময়েশ্চারাইজার ও সানস্ক্রিন কীভাবে বাছবেন, কতটুকু লাগাবেন এবং নকল পণ্য কীভাবে চিনবেন।",
    excerpt: "দশ ধাপের রুটিন দরকার নেই। তিনটি পণ্য ঠিকভাবে ব্যবহার করলেই শুরুটা ভালো হয়।",
    category: "বাংলা গাইড", cover: `${ART}beauty-sun.jpg`, shop: "mugs", links: [BEAUTY],
    contentMarkdown: `ত্বকের যত্ন মানেই অনেক দামি পণ্য নয়। নিয়মিত অভ্যাসটাই আসল।

## তিনটি পণ্য

1. **ক্লিনজার:** মুখ ধোয়ার পর টানটান লাগলে বুঝবেন সেটি আপনার জন্য বেশি কড়া।
2. **ময়েশ্চারাইজার:** তৈলাক্ত ত্বকে হালকা জেল, শুষ্ক ত্বকে ক্রিম।
3. **সানস্ক্রিন:** অন্তত SPF 30। দুই আঙুলের সমান পরিমাণ মুখ ও গলায় লাগান।

## সকাল ও রাত

- **সকালে:** মুখ ধুয়ে ময়েশ্চারাইজার, তারপর সানস্ক্রিন।
- **রাতে:** ভালো করে মুখ পরিষ্কার করে ময়েশ্চারাইজার।

প্রথম দুই সপ্তাহ শুধু এটুকুই করুন। এরপর দরকার হলে একটি সিরাম যোগ করুন। একসঙ্গে কয়েকটি নতুন পণ্য শুরু করবেন না, তাহলে কোনটিতে সমস্যা হচ্ছে বোঝা যাবে না।

## নতুন পণ্য লাগানোর আগে

কানের পেছনে একটু লাগিয়ে এক দিন দেখুন। জ্বালা, চুলকানি বা লাল হলে ব্যবহার করবেন না।

## নকল পণ্য চেনার উপায়

- বাক্স ও টিউবের ব্যাচ নম্বর মিলিয়ে দেখুন
- মেয়াদের তারিখ আছে কি না দেখুন
- অস্বাভাবিক কম দাম হলে সতর্ক হোন
- টাকা দেওয়ার আগে আসল পণ্যের ছবি চান

## রং ফর্সা করার ক্রিম থেকে দূরে থাকুন

অনেক ফর্সাকারী ক্রিমে ক্ষতিকর মাত্রায় পারদ পাওয়া গেছে এবং বিএসটিআই সেগুলো নিষিদ্ধ করেছে। সাত দিনে ফর্সা হওয়ার প্রতিশ্রুতি দেখলে সেই পণ্য কিনবেন না।

ব্রণ খুব বেশি বা ব্যথাযুক্ত হলে চর্মরোগ বিশেষজ্ঞের পরামর্শ নিন।

আমাদের [বিউটি পেজে](/beauty) ত্বকের ধরন অনুযায়ী পণ্য বেছে নিয়ে হোয়াটসঅ্যাপে আজকের দাম জেনে নিতে পারবেন।`,
    faqs: [
      ["তৈলাক্ত ত্বকে কি ময়েশ্চারাইজার লাগে?", "হ্যাঁ, লাগে। হালকা জেল ধরনের ময়েশ্চারাইজার ব্যবহার করুন। এতে ত্বক আরাম পায় এবং বারবার মুখ ধোয়ার ইচ্ছা কমে।"],
      ["মেঘলা দিনে সানস্ক্রিন লাগাতে হবে?", "বাইরে থাকলে হ্যাঁ। মেঘের ভেতর দিয়েও ক্ষতিকর রশ্মি আসে।"],
      ["ছেলেরাও কি একই রুটিন মানতে পারে?", "অবশ্যই। ত্বকের ধরন দেখে পণ্য বাছুন, প্যাকেটের লেখা দেখে নয়।"],
    ],
  },
  {
    slug: "chocolate-bouquet-guide-bangladesh",
    title: "Chocolate Bouquets in Bangladesh: Choosing One That Arrives Well",
    description: "How to choose a chocolate bouquet in Bangladesh: which chocolates hold their shape, how to handle heat, how many pieces look full and what to ask.",
    excerpt: "A chocolate bouquet has two enemies: heat and an empty middle. Plan for both.",
    category: "Gift Ideas", cover: `${ART}hamper-rose.jpg`, shop: "mugs", links: [HAMPERS],
    contentMarkdown: `A chocolate bouquet looks simple in a photo. Then it sits in Dhaka traffic at 34 degrees. A little planning keeps it beautiful.

## Which chocolates work best

- **Foil-wrapped balls** hold their shape, look rich and are easy to fix on sticks.
- **Small bars** give colour and height. Mix two or three brands.
- **Thin slabs** bend first in the heat. Put them in the centre, not at the edge.

## How many pieces look full?

For a hand bouquet, 12 to 15 pieces look balanced. For a table arrangement, think 20 or more. If the budget is small, add flowers or a teddy in the middle instead of leaving gaps.

## Heat plan

1. Choose morning or evening delivery.
2. Ask for the bouquet to be built close to the delivery time.
3. Keep it out of the sun and away from the car dashboard.
4. After it arrives, keep it in a cool room. A fridge can leave white marks, which are harmless but not pretty.

## Flowers and chocolate together

Roses bring water, and foil keeps chocolate dry. Leave a paper layer between them. Strongly scented flowers such as lilies can change the taste of unwrapped chocolate.

## Make it personal

Replace the shop card with your own words. Our [card message examples](/blog/gift-card-message-examples) can help. A [photo mug](/custom-mugs-bangladesh) at the base also gives the bouquet something that stays after the last piece is eaten.

## What to ask before you order

Which chocolates exactly? How many pieces? What is the expiry date? Is the picture the real size? On our [gift hampers page](/hampers), choose Rose & Gold Bouquet or Midnight Surprise and send us your budget and date.`,
    faqs: [
      ["Can a chocolate bouquet be sent outside Dhaka?", "Dry, wrapped chocolate can travel in cool weather, but heat is a risk on a long journey. Ask us about your district and date before you order."],
      ["Can I choose the chocolate brand?", "Yes. Tell us what they like and your budget. We confirm what is available before you pay."],
      ["How long does it stay fresh?", "The chocolate follows the date on its wrapper. Fresh flowers in the same bouquet usually look best for two to four days."],
    ],
  },
  {
    slug: "flower-gift-season-guide-bangladesh",
    title: "Which Flowers to Give, and When They Are at Their Best",
    description: "A season-by-season flower gift guide for Bangladesh, with the meaning of common flowers, simple care and ideas for combining them with a gift.",
    excerpt: "The right flower is usually the one that is in season this week.",
    category: "Gift Ideas", cover: `${ART}hamper-flowers.jpg`, shop: "mugs", links: [HAMPERS],
    contentMarkdown: `Flowers are one of the few gifts that nobody has to find space for. They are also a farm product, so price and quality move with the season.

## Winter: the generous months

Roses, gladioli, marigolds, chrysanthemums and gerberas are plentiful and strong from about December to February. This is the time for a large bouquet.

## Around 14 February and 21 February

Demand rises sharply. Roses cost much more in the days before Valentine’s Day, and marigolds before national days. Order early, or choose another flower. Pink gerberas look just as warm.

## Summer and rain

Tuberose (rajanigandha) and other scented white flowers suit warm evenings. Petals bruise in rain, so ask for a paper sleeve and a dry handover.

## What people usually read into flowers

- **Red rose:** love, very clearly
- **White or pink rose:** respect, thanks or a gentle apology
- **Sunflower:** cheer, good for a friend or a graduate
- **Tuberose:** weddings and formal evenings
- **Marigold:** celebration, holud and festivals
- **White chrysanthemum:** some families connect it with mourning, so ask first

## Make them last

1. Cut two centimetres from the stem, at an angle.
2. Remove leaves below the water.
3. Change the water every day.
4. Keep the vase away from fruit, sun and a direct fan.

## Flowers and something that stays

Flowers last days. A mug, frame or T-shirt lasts years. Our [mixed hampers](/hampers) combine both. Tell us your date and we suggest what is fresh that week.`,
    faqs: [
      ["Are roses always the most expensive?", "No. In winter they can be very reasonable. Before Valentine’s Day the price rises because many people want them on the same day."],
      ["Can I choose exact flowers?", "You can ask for a type and colour, but fresh supply changes daily. Tell us a second choice, so we do not have to guess."],
      ["What if she is allergic to flowers?", "Choose a balloon and chocolate hamper, or paper flowers. Strong scents can also cause headaches, so avoid lilies and tuberose."],
    ],
  },
  {
    slug: "balloon-surprise-at-home",
    title: "A Birthday Balloon Surprise at Home, Planned in One Evening",
    description: "Set up a balloon birthday surprise at home in Bangladesh: colours, quantity, timing, safety for children and a gift that fits the theme.",
    excerpt: "Thirty balloons in one corner look better than sixty spread around the room.",
    category: "Gift Ideas", cover: `${ART}hamper-balloon.jpg`, shop: "mugs", links: [HAMPERS, ["Birthday gift ideas", "/birthday-gift-bangladesh"]],
    contentMarkdown: `You need one corner, two colours and somebody who can keep a secret for three hours.

## Choose the corner

Pick a plain wall near good light, where the cake table will stand. Every photo will be taken there. Leave the rest of the room alone.

## Colours

Two main colours and one metallic are enough. Try orange, cream and gold, or navy, sky blue and silver. If you know the colour of the birthday outfit, avoid the same shade behind it.

## How many?

- **Small corner:** 25 to 30
- **Arch above a table:** 60 to 80
- **Only a gift bunch:** 6 to 9, tied at different heights

Blow them up on the same day. Balloons shrink overnight, and heat makes them burst.

## A timeline

1. **5 pm:** clear the wall, lay out tape and thread.
2. **5:30 pm:** inflate. Use a hand pump and share the work.
3. **6:30 pm:** fix the large ones first, then fill gaps with small ones.
4. **7 pm:** cake, gift and card on the table. Take a test photo.
5. **7:30 pm:** lights off, everybody quiet.

## Safety

Keep uninflated and burst balloons away from small children, because they can choke on them. Keep balloons away from candles and gas burners. Ask what gas is used in floating balloons. Hydrogen is flammable, so do not use it near a flame.

## The gift in the middle

A balloon corner needs something to open. The Balloon Pop Birthday and Little One’s Birthday [hampers](/hampers) come with a cake, a [name mug](/custom-mugs-bangladesh) and chocolate.`,
    faqs: [
      ["Can you deliver balloons already inflated?", "It depends on your area and the distance. Tell us the address and time on WhatsApp, and we will tell you what is realistic."],
      ["Do balloons float without helium?", "No. Balloons filled with ordinary air need a wall, string or stand. Floating balloons need a lighter gas, which costs more."],
      ["What time is best for a midnight surprise?", "Have everything ready by 10 pm. Late-night delivery depends on the area, so ask several days before."],
    ],
  },
  {
    slug: "gift-ideas-for-mother-bangladesh",
    title: "Gifts for Your Mother When She Says She Needs Nothing",
    description: "Thoughtful gift ideas for mothers in Bangladesh, from family photo mugs and tea to skincare, flowers and help with a long-delayed task.",
    excerpt: "She will say “why did you spend money?” and then keep it for twenty years.",
    category: "Gift Ideas", cover: `${ART}hamper-mother.jpg`, shop: "mugs", links: [HAMPERS],
    contentMarkdown: `“I have everything” usually means “do not spend money on me”. So look for something that is small, useful and clearly chosen for her.

## Notice before you buy

For one week, watch what she repeats. The cup she always uses. The cream that is almost empty. The photo she shows to visitors. Those are better clues than any gift list.

## Ideas that usually work

1. **A mug with a family photo from an ordinary day,** not a studio picture. She will know the story behind it.
2. **Good tea in a tin** she can use again.
3. **Hand cream and a soft moisturiser,** in the simple type she already uses. Avoid anything called anti-ageing.
4. **Her recipe, printed.** Take a photo of her handwriting and put it on a mug or a framed print.
5. **A comfortable cotton T-shirt** for morning walks.
6. **Flowers on a normal Tuesday,** when she is not expecting them.

## Give time as well

Write a card with one real promise: “I will take you to the eye doctor this week” or “I will scan all the old albums”. Then do it.

## If you live far away

Choose a delivery time when she is at home, and call while she opens it. Ask a neighbour or cousin to take a photo of the moment.

## A ready combination

The Ma, With Love [hamper](/hampers) brings together seasonal flowers, a photo mug, tea, hand cream and a letter card. You can swap anything. For example, take out the tea and add a shawl or her favourite sweets.

If you do not know what to write, begin with one memory. “I still remember the lunch box you made for my exam” is better than any poem.`,
    faqs: [
      ["What photo works best on a mug for my mother?", "A bright, sharp picture with faces close to the camera. Family moments at home often mean more than formal photos."],
      ["Is skincare a good gift for a mother?", "Yes, if you choose what she already uses or something gentle. Avoid products that suggest she should look younger or lighter."],
      ["Can you deliver to my mother in another district?", "Yes. We deliver to all 64 districts. Fresh flowers and cake depend on the area, so ask us first."],
    ],
  },
  {
    slug: "gift-ideas-for-father-bangladesh",
    title: "What to Give Your Father: 9 Ideas He Will Actually Use",
    description: "Practical gift ideas for fathers in Bangladesh, from comfortable T-shirts and caps to tea, a desk mug and restored family photos.",
    excerpt: "Fathers are easy to please and hard to buy for. Go for useful, then add one personal line.",
    category: "Gift Ideas", cover: `${ART}hamper-father.jpg`, shop: "t-shirts", links: [HAMPERS],
    contentMarkdown: `Many fathers keep a new shirt in its packet for a year because the old one “is still fine”. Choose something he can start using today.

## For his daily routine

1. **A soft cotton T-shirt** in the size he really wears. Check the label of his favourite one.
2. **A cap for the morning walk,** in a dark colour with a small design.
3. **A large mug with a comfortable handle.** Print something short: his name, the year he started work or the name of his village.
4. **Tea and biscuits** he likes but does not buy for himself.
5. **A good shaving razor or a gentle face wash,** without making a speech about it.

## For his memory

6. **An old photo, scanned and framed.** His own parents, his school football team or the first family home.
7. **A family tree print** with names he can correct. He will enjoy correcting it.
8. **A small book of questions.** “What was your first salary?” Fill it in together.

## For his time

9. **Take over one job** for a month: the electricity bill, the online ticket or the phone storage that is always full.

## What to avoid

Loud slogans, complicated gadgets without help, and anything with a password.

## Writing the card

Fathers may not say much, but they keep cards. One sentence is enough: “You never told us how hard it was. Now I know.”

## Put it together

The Baba’s Comfort Box [hamper](/hampers) has a T-shirt, tea, dates or nuts and a mug. To design the shirt yourself, open the [Design Studio](/design-studio), place one small line on the chest and keep the rest plain.`,
    faqs: [
      ["How do I find my father’s size secretly?", "Measure a T-shirt that he wears often, from armpit to armpit, and compare it with our size guide. Do not rely on the letter on an old label."],
      ["What should I print on a mug for my father?", "Something short that only your family understands. His nickname, a place or a year works better than a common slogan."],
      ["Can I add a photo to the hamper?", "Yes. Send the original file on WhatsApp and tell us if you want it on the mug or as a framed print."],
    ],
  },
  {
    slug: "anniversary-gift-ideas-bangladesh",
    title: "Anniversary Gifts by Year: From the First to the Twenty-Fifth",
    description: "Anniversary gift ideas for husbands and wives in Bangladesh, sorted by how long you have been together, with small plans for the evening.",
    excerpt: "The first year needs romance. The tenth year needs a babysitter.",
    category: "Gift Ideas", cover: `${ART}hamper-anniversary.jpg`, shop: "mugs", links: [HAMPERS, ["Couple T-shirt ideas", "/blog/couple-tshirt-hoodie-ideas"]],
    contentMarkdown: `A good anniversary gift shows that you noticed the year you just had. That is why it should change as you do.

## Year 1: proof that it happened

Two mugs with your date, or a framed photo that is not from the wedding album. Choose one from an ordinary evening at home.

## Years 2 to 4: play

Matching [T-shirts or hoodies](/blog/couple-tshirt-hoodie-ideas) with a private joke. A trip of one day. Dinner at the place where you had your first argument.

## Year 5: look back

Print five photos, one for each year, and write one line under each. Add five roses, not fifty.

## Years 6 to 9: rest

You are probably tired. Give sleep. Arrange for somebody to look after the children, buy breakfast for the next morning and switch off your phone.

## Year 10: something large

Ask both families for a short message. Print them together in a small book, or as a poster with your names in the centre.

## Years 15 to 25: the people around you

Invite the friends who were at the wedding. T-shirts for the whole family with the year on them make a photograph that your children will keep. You get 15% off from 20 pieces with our [bulk order planner](/bulk-orders).

## If you forgot

Do not pretend. Say it, then plan something real for the weekend. A [hurry-up order](/blog/urgent-custom-tshirt-order-dhaka) is possible sometimes, so message us first.

## Three things to put in the box

One thing to eat, one thing that fades and one thing that stays. For example: chocolate, flowers and a mug. The First Anniversary Box on our [hampers page](/hampers) follows this rule.`,
    faqs: [
      ["What is a good first anniversary gift on a small budget?", "Two photo mugs or one framed photo with a handwritten letter. The letter matters more than the price."],
      ["Should couples give the same gift to each other?", "They can. Many couples choose one shared gift, such as a trip or matching mugs, and write separate cards."],
      ["How early should I order?", "At least ten days before the date for custom items. Tell us the date in your message so we can confirm it."],
    ],
  },
  {
    slug: "eid-gift-hamper-guide-bangladesh",
    title: "Eid Gift Hampers for Family, Neighbours and Colleagues",
    description: "Plan Eid gift hampers in Bangladesh: what to put inside for elders, children, neighbours and office colleagues, and when to order.",
    excerpt: "Dates, something sweet, something scented and the person’s name. That is an Eid hamper.",
    category: "Festivals", cover: `${ART}hamper-eid.jpg`, shop: "t-shirts", links: [HAMPERS, BULK],
    contentMarkdown: `Eid gifts are often the same box for everybody. A small change for each person makes them feel remembered.

## A simple base

Start with dates, chocolates or sweets, a small attar or candle and a card. Then change one item.

- **Parents and elders:** tea, a soft T-shirt or a photo mug. Avoid very sweet boxes if they have diabetes.
- **Children:** a small toy, colouring book and their name on a mug. Salami in a pretty envelope is still the main event.
- **Newly married couple:** two matching mugs.
- **Neighbours:** fruit or snacks they can share with visitors.
- **Household staff:** give a useful gift in addition to the bonus, never in place of it.
- **Colleagues:** something for the desk, with no company slogan.

## Scent and food

Perfume is personal. Choose light attar in a small bottle, or a candle. For food, check the date, and tell people about nuts.

## For a company

Decide the budget per box and the number of boxes. Send names in one list. A logo belongs on the ribbon or the lid, not on every item. You get 15% off custom items from 20 pieces, and up to 25% can be agreed from 100. Use the [bulk order planner](/bulk-orders).

## When to order

Printing and courier services are full in the last ten days of Ramadan. Agree on the design in the first two weeks and plan to receive everything one week before Eid.

## Matching clothes

Family T-shirts for the Eid afternoon are comfortable after a morning in panjabi and sari. Keep the design small and put each child’s name on the back.

See Eid Morning and Iftar Table Basket on our [hampers page](/hampers).`,
    faqs: [
      ["Can each hamper have a different name?", "Yes. Send one list with names and any changes. We use the spelling in your list."],
      ["What if Eid moves by a day?", "The date depends on the moon, so plan delivery for a week before. Then one day makes no difference."],
      ["Can you send hampers to several addresses?", "Yes. Send each address with a phone number. Ask early, because courier capacity is limited before Eid."],
    ],
  },
  {
    slug: "gift-by-budget-bangladesh",
    title: "Gift Ideas by Budget: ৳500, ৳1,000, ৳2,500 and ৳5,000",
    description: "What a good gift looks like at four budgets in Bangladesh, with current starting prices for mugs, T-shirts and hoodies and ideas for mixing them.",
    excerpt: "A ৳500 gift with a good card beats a ৳5,000 gift without one.",
    category: "Gift Ideas", cover: `${ART}hamper-friend.jpg`, shop: "mugs", links: [HAMPERS, ["Current offers", "/sale"]],
    contentMarkdown: `Prices below are starting prices in our shop at the time of writing. Check the product page before you order. Delivery is ৳100, and free from ৳1,500.

## Around ৳500

One custom thing, done well.

- A photo mug, from ৳399
- A T-shirt with a short line, from ৳499
- A cap with initials, from ৳499

Spend the rest of your effort on the card.

## Around ৳1,000

Two things that belong together.

- Mug and a box of chocolates
- T-shirt and a small plant
- Two mugs for a couple

## Around ৳2,500

A gift that feels like a parcel.

- A hoodie, from ৳1,299, with a mug and snacks
- Two couple T-shirts with chocolate and flowers
- A skincare set chosen for one person, with a lip balm

You also pass the free delivery line.

## Around ৳5,000

An occasion, not only an object.

- A mixed hamper with flowers, cake, balloons and something custom
- Hoodies for two, with a framed photo
- A small gift for everybody in the family

## How to look generous on any budget

1. **Wrap it simply.** Brown paper, string and one flower.
2. **Give one good thing** instead of three average ones.
3. **Remove the price sticker,** but keep the size card.
4. **Say why you chose it.** That is the part people repeat to others.

## Giving as a group

Ten friends with ৳500 each can give something memorable. Choose one person to collect the money, and set the last day to join.

On the [hampers page](/hampers) you can choose your budget first. We tell you honestly what fits.`,
    faqs: [
      ["What is the cheapest custom gift you make?", "Photo mugs start from ৳399. The current price is always shown on the product page."],
      ["Can you make a hamper for exactly my budget?", "Tell us the amount and what matters most to you. We suggest a combination and confirm the final price before you pay."],
      ["Is it rude to ask for the size?", "Not at all. A gift that fits is better than a surprise that does not. You can also ask a family member."],
    ],
  },
  {
    slug: "gift-card-message-examples",
    title: "What to Write on a Gift Card: 40 Lines in English and Bangla",
    description: "Forty short gift card messages in English and Bangla for birthdays, love, parents, thanks, apology, Eid, a new baby and a farewell.",
    excerpt: "Stuck at “Happy Birthday”? Take one of these, then change one word so it is yours.",
    category: "Gift Ideas", cover: `${ART}hamper-sorry.jpg`, shop: "mugs", links: [HAMPERS],
    contentMarkdown: `A card has room for about two sentences. Use one from below, then add a detail that only you know.

## Birthday

- Another year, and you still cannot reply to messages on time. Happy birthday.
- The world got better on this day. So did our group photos.
- May this year be kinder than the last one.
- শুভ জন্মদিন। তোমার হাসিটা যেন এমনই থাকে।
- আরেকটা বছর একসঙ্গে। আরও অনেকগুলো বাকি।

## Love

- You are my favourite ordinary day.
- I would still choose the seat next to you.
- Tea is better when you make it. Everything is.
- তোমার সঙ্গে চুপ করে থাকাটাও ভালো লাগে।
- যেখানে তুমি, সেখানেই বাসা।

## Parents

- Everything I do well, I first saw you do.
- You carried so much and never mentioned it. I noticed.
- তোমাদের দোয়াতেই এতদূর আসা।
- মা, এবার একটু নিজের জন্য সময় নাও।
- বাবা, তোমার কাছ থেকেই শেখা, হাল ছাড়তে নেই।

## Thank you

- You helped when it was not your job. Thank you.
- I will remember this longer than you will.
- আপনার সময় ও যত্নের জন্য কৃতজ্ঞ।
- Thank you for explaining it the fourth time.
- পাশে থাকার জন্য ধন্যবাদ।

## Sorry

- I was wrong, and I know exactly which part.
- You deserved better words from me.
- রাগ কমলে একবার ফোন দিও। আমি অপেক্ষায় আছি।
- I am sorry. No “but”.
- ভুলটা আমারই ছিল।

## Eid and festivals

- Eid Mubarak from our home to yours.
- May your table be full and your phone quiet.
- ঈদের আনন্দ ছড়িয়ে পড়ুক সবার ঘরে।
- শুভ নববর্ষ। নতুন বছর হোক নতুন গল্পের।
- শারদীয় শুভেচ্ছা। ভালো থাকুন সবাই মিলে।

## New baby, wedding and farewell

- Welcome, little one. Your parents are already tired and already happy.
- May you always argue about small things only.
- নতুন অতিথির জন্য অনেক ভালোবাসা।
- দুজনের পথচলা সহজ হোক, সুন্দর হোক।
- New office, same friend. Do not become formal.
- বিদায় নয়, আবার দেখা হবে।

## Any day

- No reason. I just thought of you.
- Eat first. Then read this again.
- তোমার কথা মনে পড়ল, তাই।
- You have survived every bad day so far.

Many of these also fit on a [mug](/custom-mugs-bangladesh) or a T-shirt. Try one in the [Design Studio](/design-studio), or add it to a [hamper](/hampers).`,
    faqs: [
      ["Can you print my message on the card?", "Yes. Send the exact text with the order. We print what you send, so please check the spelling."],
      ["How long should a card message be?", "One or two sentences. If you have more to say, write a letter and put it in the box."],
      ["Can I use these lines on a T-shirt?", "Yes. They are ours and you can use them for your own gifts. Short lines print best."],
    ],
  },
  {
    slug: "graduation-farewell-gift-ideas",
    title: "Graduation and Farewell Gifts for Friends, Students and Colleagues",
    description: "Gift ideas for convocation day, a school farewell or a colleague who is leaving, including signature T-shirts, group mugs and simple hampers.",
    excerpt: "On a last day, people want proof that they were part of something.",
    category: "Gift Ideas", cover: `${ART}hamper-graduate.jpg`, shop: "t-shirts", links: [HAMPERS, BULK],
    contentMarkdown: `Last days are strange. Everyone is happy and nobody wants to go home. The best gifts give people something to sign, wear or keep on a desk.

## The signature T-shirt

It has survived every trend because it works. Order plain white 100% cotton T-shirts with a small print on the chest and an empty back. Bring fabric pens, not ordinary markers. Put cardboard inside the shirt so the ink does not go through.

Iron the back from the inside before the first wash, so the signatures last longer. Follow the instructions on the pen.

## For convocation day

- Sunflowers photograph better with a black gown than red roses.
- Bring water, tissues and a power bank. The graduate will remember that.
- Print one good photo the same week and frame it for the parents. They worked for this too.

## For a student who is going abroad

Weight matters. Choose light things: a T-shirt with the name of the street where you grew up, a folded letter for the first difficult week, or photos on a small card. A mug is lovely but heavy.

## For a colleague

Collect one sentence from each person in the team. Print them together on a poster or around a mug. Avoid jokes about age or salary.

## For a teacher

A name mug, a notebook and a card signed by the whole class. Keep it modest, so that every student can take part.

## For a whole class or office

You get 15% off from 20 pieces, and up to 25% can be agreed from 100. ${FACTS.corporateTime} Collect sizes early with [this method](/blog/how-to-collect-tshirt-sizes-group-order).

The Graduate and Thank You, Teacher are ready ideas on the [hampers page](/hampers).`,
    faqs: [
      ["Which T-shirt is best for signatures?", "White or cream 100% cotton. Pens write smoothly on it, and dark ink is easy to read."],
      ["Can you print everyone’s name for the farewell?", "Yes. Send the names as text in one list. A back print with all names works well for one class."],
      ["What should I give a boss who is leaving?", "Something from the whole team, with short personal messages. One shared gift feels better than many small ones."],
    ],
  },
  {
    slug: "new-baby-gift-guide-bangladesh",
    title: "New Baby Gifts: What Helps the Parents Too",
    description: "Useful newborn gift ideas in Bangladesh, what to avoid, when to visit and how to include something for the mother and older children.",
    excerpt: "The baby will not remember your gift. The mother will remember if you brought food.",
    category: "Gift Ideas", cover: `${ART}hamper-baby.jpg`, shop: "mugs", links: [HAMPERS],
    contentMarkdown: `New parents receive many tiny clothes in the same size. Here is how to bring something different.

## For the baby

- Clothes for **six to nine months,** not for a newborn. Everybody buys the smallest size.
- Soft cotton with simple fastenings, and no strings or loose buttons
- Muslin cloths. Nobody has too many.
- A soft toy with stitched eyes, for later. It should stay out of the cot while the baby sleeps.

## For the mother

She has done the hard part, and most visitors look past her.

- Food she can eat with one hand
- An unscented hand cream and a lip balm. Strong perfume can bother a newborn.
- A large mug with a lid, because every cup of tea will get cold
- An hour of help, with a day and a time

## For the older brother or sister

A small gift of their own prevents a lot of tears. A T-shirt that says “Big Brother” or “Big Sister” makes them part of the news. You can design it in the [Design Studio](/design-studio).

## What to avoid

Baby skincare with strong scent, necklaces and amulets around the neck, honey for a baby under one year, and formula milk unless the parents asked for it.

## Visiting

Ask before you go. Wash your hands. Do not kiss the baby’s face, and stay at home if you have a cough. Twenty minutes is a good visit.

## Balloons and flowers

Keep both in the living room. Pollen, scent and burst balloon pieces do not belong near a cot.

Hello, Little One on our [hampers page](/hampers) includes something for the mother. Tell us if you want it without scent.`,
    faqs: [
      ["What size should I buy for a newborn?", "Buy six to nine months. Babies grow quickly, and most families already have enough small sizes."],
      ["Is a teddy bear safe for a baby?", "Choose one without buttons or loose parts, and keep it out of the cot during sleep. It is more useful after the first year."],
      ["When is the right time to visit?", "Ask the parents. Many prefer visitors after the first one or two weeks, when the mother has rested a little."],
    ],
  },
  {
    slug: "gift-hamper-bangla-guide",
    title: "গিফট হ্যাম্পার অর্ডার করার আগে যে বিষয়গুলো ভাববেন",
    description: "জন্মদিন, বিবাহবার্ষিকী বা ঈদে ফুল, চকলেট, বেলুন ও কাস্টম উপহার দিয়ে হ্যাম্পার বানানোর সহজ গাইড: বাজেট, সময় ও ডেলিভারি।",
    excerpt: "কার জন্য, কোন দিন, কত বাজেট, এই তিনটি ঠিক থাকলেই সুন্দর একটি হ্যাম্পার বানানো যায়।",
    category: "বাংলা গাইড", cover: `${ART}hamper-rose.jpg`, shop: "mugs", links: [HAMPERS],
    contentMarkdown: `একটি ভালো হ্যাম্পারে তিন ধরনের জিনিস থাকে: খাওয়ার মতো কিছু, দেখতে সুন্দর কিছু, আর রেখে দেওয়ার মতো কিছু।

## আগে তিনটি প্রশ্ন

1. **কার জন্য?** মায়ের উপহার আর বন্ধুর উপহার এক রকম হয় না।
2. **কোন দিন?** তারিখ আর সময় আগে ঠিক করুন।
3. **বাজেট কত?** আগে বললে ঠিক সেই অনুযায়ী সাজানো যায়।

## কী কী রাখা যায়

- তাজা ফুল: গোলাপ, জারবেরা, সূর্যমুখী বা রজনীগন্ধা
- চকলেট বা চকলেটের তোড়া
- বেলুন
- ছোট কেক
- নাম বা ছবি দেওয়া [কাস্টম মগ](/custom-mugs-bangladesh)
- কাস্টম টি-শার্ট
- সুগন্ধি মোমবাতি, চা বা স্কিন কেয়ার
- নিজের হাতে লেখা কার্ড

## কাকে কী দেবেন

**মা:** ফুল, চা, হাতের ক্রিম আর পরিবারের ছবির মগ।

**বাবা:** আরামদায়ক টি-শার্ট, খেজুর বা বাদাম, বড় মগ।

**প্রিয় মানুষ:** গোলাপ, চকলেট আর দুজনের তারিখ লেখা মগ।

**বন্ধু:** মজার লেখা টি-শার্ট, স্ন্যাকস আর বেলুন।

**শিক্ষক:** নাম লেখা মগ, নোটবুক আর সবার সই করা কার্ড।

## সময়ের হিসাব

মগ বা টি-শার্টের মতো কাস্টম জিনিস থাকলে অন্তত সাত থেকে দশ দিন আগে জানান। ভালোবাসা দিবস, পহেলা বৈশাখ আর ঈদের আগে ফুলের দাম ও কুরিয়ারের চাপ দুটোই বাড়ে।

## ঢাকার বাইরে

কাস্টম মগ, টি-শার্ট ও শুকনো উপহার ৬৪ জেলাতেই পাঠানো যায়। তাজা ফুল, কেক ও ফোলানো বেলুন এলাকার ওপর নির্ভর করে। তাই আগে জেনে নিন।

আমাদের [গিফট হ্যাম্পার পেজে](/hampers) ২৫টি আইডিয়া আছে। পছন্দ করে বাজেট ও তারিখ দিলে হোয়াটসঅ্যাপে দাম জানিয়ে দেব।`,
    faqs: [
      ["হ্যাম্পারের জিনিস বদলানো যাবে?", "হ্যাঁ। যেকোনো আইটেম বাদ দিতে বা বদলাতে পারবেন। চূড়ান্ত দাম আগে জানিয়ে দেওয়া হয়।"],
      ["দাম আগে লেখা নেই কেন?", "ফুল, কেক ও আমদানি করা চকলেটের দাম দিন অনুযায়ী বদলায়। তাই আপনার তারিখ জেনে সঠিক দাম বলি।"],
      ["রাত ১২টায় ডেলিভারি হয়?", "এলাকা ও দিনের ওপর নির্ভর করে। কয়েক দিন আগে হোয়াটসঅ্যাপে জেনে নিন।"],
    ],
  },
  {
    slug: "holud-wedding-group-tshirts",
    title: "Holud and Wedding T-Shirts for Bride, Groom and Both Families",
    description: "Plan matching T-shirts for a holud, wedding morning or bachelor trip in Bangladesh, with role ideas, colours and an easy order plan.",
    excerpt: "The best wedding photos often happen before anyone is dressed.",
    category: "Groups and Teams", cover: `${PHOTO}tshirt_floral.webp`, shop: "t-shirts", links: [BULK, ["Bride-to-Be hamper", "/hampers"]],
    contentMarkdown: `Between the mehedi, the parlour and the stage, there are hours when everybody is in ordinary clothes. A simple matching T-shirt turns those hours into pictures.

## Where they work

- **Mehedi evening,** when sleeves get in the way
- **Getting ready,** with a loose neck that does not touch the makeup
- **Holud dance practice,** which needs cotton and space to move
- **Decoration team,** who will climb ladders all day
- **The trip after the wedding,** when everyone is finally relaxed

## Who wears what

Do not print “Bride Squad” on twenty identical shirts. Give people roles: Chief of Snacks, Lighting Minister, Keeper of the Ring, Official Crier. Ask before you give an uncle a joke title.

The couple can have a different colour. For example, everyone wears mustard and the couple wears white.

## Colours

Mustard, marigold and cream suit holud. Avoid pure yellow on yellow decoration, because people vanish. Turmeric stains, so choose T-shirts nobody plans to wear to the office.

## Necks and sizes

A wide or slightly loose neck is easier over a hairstyle. Order one size larger for the bride if she will change without help. Collect sizes from both families in [one sheet](/blog/how-to-collect-tshirt-sizes-group-order).

## Numbers and price

T-shirts start from ৳499. You get 15% off from 20 pieces, and up to 25% can be agreed from 100. Two families reach 20 quickly. Send the total through the [bulk order planner](/bulk-orders).

## Timing

Place the order two to three weeks before the first event. ${FACTS.corporateTime} The week of the wedding is not the time to correct a spelling mistake.`,
    faqs: [
      ["Can bride and groom shirts have a different design?", "Yes. Many groups use one base design and change the title or colour for the couple."],
      ["What fabric is best for a holud?", "100% cotton. It is comfortable in a warm room and you will move a lot."],
      ["Can you print each person’s role?", "Yes. Send a list with name, size and role. Check the spelling with someone from each family."],
    ],
  },
  {
    slug: "volunteer-event-tshirts-colours",
    title: "Event Volunteer T-Shirts: A Colour System That Works",
    description: "Use T-shirt colours and large back prints so guests can find the right volunteer at a fair, conference, run or charity event in Bangladesh.",
    excerpt: "If a guest has to read a name badge to find help, the T-shirt has failed.",
    category: "Groups and Teams", cover: `${PHOTO}tshirt_motivational.webp`, shop: "t-shirts", links: [BULK],
    contentMarkdown: `At a busy event, clothing is a sign. Guests look for a colour first, a large word second and a face third.

## Give each job a colour

- **Information:** orange or yellow
- **Security and entry:** black or navy
- **First aid:** white with a green mark. The red cross emblem is legally protected, so do not use it.
- **Stage and technical:** dark grey
- **Organisers:** a colour nobody else has

Four colours are enough. With seven, guests stop noticing the system.

## Print large on the back

People see volunteers from behind, bent over a table or talking to someone. Print one word at least 8 cm high: INFO, STAGE, FIRST AID, ENTRY. In Bangladesh, add the Bangla word under it.

## Keep the front simple

Event name and year on the left chest. Sponsor logos can go under the back word, in one colour, so they do not compete with it.

## Quantity

Count shifts, not people. A volunteer who works two hot days needs two T-shirts. Add ten percent for late helpers, mostly in M, L and XL.

## Fabric

For outdoor work choose 100% cotton for comfort, or a cotton-polyester blend if shirts must dry overnight.

## The briefing

Show the colour system on the map and on the event page. Tell every volunteer what each colour means, so that anyone can send a guest to the right person.

## After the event

Leave out the date if you want to use the shirts next year. Collect them, wash them and store them by size.

You get 15% off from 20 pieces. Send one line for each colour through the [bulk order planner](/bulk-orders), or attach your sheet on WhatsApp.`,
    faqs: [
      ["How many extra T-shirts should we order?", "About ten percent, mostly M, L and XL. Volunteers often bring a friend on the day."],
      ["Can one order have several colours?", "Yes. Give us the quantity and sizes for each colour. The total quantity counts for the discount."],
      ["Can you print English and Bangla together?", "Yes. Put the larger word first and keep the same thickness, so both can be read from a distance."],
    ],
  },
  {
    slug: "oversized-tshirt-fit-guide",
    title: "Oversized T-Shirts: How to Get the Fit Right",
    description: "What makes a T-shirt oversized instead of just too big, how to choose your size, where to place the print and how to style it in warm weather.",
    excerpt: "Two sizes up is not oversized. It is only two sizes up.",
    category: "Design Tips", cover: `${PHOTO}tshirt_retro.webp`, shop: "t-shirts", links: [["Size guide", "/size-guide"]],
    contentMarkdown: `The oversized look depends on proportion. The body is wide, the shoulder line drops and the length stays under control. A normal shirt that is too large is long everywhere, which looks like borrowed clothing.

## Three places to check

1. **Shoulder seam:** should fall two to five centimetres past your shoulder bone.
2. **Length:** should end around the middle of your trouser fly. Longer makes your legs look short.
3. **Sleeve:** close to the elbow, with space around the arm.

## Which size?

If the product is **cut as oversized,** choose your normal size. If it is a **regular cut,** go up one size and check the length in the [size guide](/size-guide). Two sizes up usually makes the neck too wide.

## Print placement changes

On a wide shirt, a small centre print looks lost. Two options work better:

- A **large back print** of 28 to 32 cm, with a tiny mark on the chest
- A **medium front print** placed slightly higher than usual

Remember that a dropped shoulder moves the sleeve print toward the elbow.

## Styling in the heat

- Straight or slightly tapered trousers. Very tight jeans make the top look larger.
- Tuck in only the front for a cleaner line.
- Choose breathable cotton. A loose shirt moves air, and that is half the reason to wear one.
- Keep other things simple. One statement is enough.

## For groups

Not everybody likes an oversized fit. For a reunion or office, choose a regular cut and let people pick a larger size if they want the look.

Try your print size on a garment in the [Design Studio](/design-studio) before you order. ${FACTS.minimum}`,
    faqs: [
      ["Can short people wear oversized T-shirts?", "Yes. Watch the length. A cropped or tucked front keeps the proportions balanced."],
      ["Does an oversized shirt need more print size?", "Usually yes. A back print of around 30 cm looks natural, while 20 cm can look small."],
      ["Will it shrink to a normal size?", "Cotton can shrink a little, but it will not become a regular fit. Wash it cold to keep the shape."],
    ],
  },
  {
    slug: "choose-tshirt-colour-for-print",
    title: "Which T-Shirt Colour Makes Your Design Look Best?",
    description: "Match your artwork to the right garment colour with simple contrast rules, print examples and advice on black, white, navy, grey and cream.",
    excerpt: "A great design on the wrong colour looks average. Here is a two-minute test.",
    category: "Design Tips", cover: `${PHOTO}hoodie_retro.webp`, shop: "t-shirts", links: [["Prepare your logo", "/blog/design-logo-for-screen-printing"]],
    contentMarkdown: `Before you argue about favourite colours, do this: change your design to black and white on your phone, then place it on the shirt colour. If it disappears, the colours were never going to save it.

## The reliable five

**White.** Everything prints clearly on it, and photos look natural. It shows stains and can be slightly transparent.

**Black.** Bright colours and neon look powerful. Dark photos look like a hole. Dust and lint show in daylight.

**Navy.** As easy as black, and softer for offices. White, cream, orange and sky blue work well.

**Heather grey.** Friendly and forgiving. Avoid mid-tone prints such as dull blue or brown.

**Cream.** Makes simple line drawings look expensive. Choose dark brown, green or rust instead of pure black.

## Risky pairs

- Red on black: low contrast, hard to read
- Yellow on white: almost invisible
- Red on green: difficult for many colour-blind people
- Purple on navy: disappears in the evening

## If you need several colours for a group

Prepare two versions of the art: one with light ink for dark shirts, one with dark ink for light shirts. Do not force one file onto everything.

## Outline or no outline?

A thin white or cream line around the design separates it from the fabric. It works for stickers and badges. It ruins delicate line drawings.

## A last check

Phone screens glow. Fabric does not. Lower the brightness to about half and look again. That is closer to the real result.

We print clothing with DTF, which puts a white layer under the colours, so light designs stay bright on dark fabric. Compare colours in the [Design Studio](/design-studio) before you order.`,
    faqs: [
      ["Can you print white on a black T-shirt?", "Yes. DTF prints solid white on dark fabric, so a white design on black is one of the clearest combinations."],
      ["Which colour is best for a photo?", "White, cream or light grey for most photos. Bright photos with a clean cut-out can also look strong on black."],
      ["Will the print match my screen exactly?", "Not exactly. Screens give out light and fabric reflects it. Send colour codes if a brand colour is important."],
    ],
  },
  {
    slug: "custom-cap-logo-design-guide",
    title: "Designing a Custom Cap: Logo Size, Position and Common Mistakes",
    description: "How to design a custom cap that looks clean: print area, letter size, colours, cap shapes and mistakes to avoid for teams and small businesses.",
    excerpt: "A cap gives you a space the size of a playing card. Use it for one idea.",
    category: "Design Tips", cover: `${PHOTO}cap_space.webp`, shop: "caps", links: [["Custom cap Bangladesh", "/custom-cap-bangladesh"], BULK],
    contentMarkdown: `People look at your forehead before they look at your shirt. That makes a cap one of the best places for a logo, and one of the easiest to overcrowd.

## The space you have

The front panel gives you roughly 10 cm by 5 cm. It is also curved, with a seam down the middle on many caps. So keep important details away from the exact centre if they are thin.

## What fits

- One symbol
- One short word, up to about eight letters
- A symbol above a small word

## What does not

- A full address
- A phone number
- A slogan with more than four words
- A square photo

## Letter size

Small letters should be at least 6 mm high. Print the design on paper at real size, tape it to a cap and look from three metres away.

## Which shape?

**Structured caps** have a firm front and hold a logo flat. Good for companies and teams.

**Soft caps** feel relaxed. Good for small symbols and gifts.

**Flat brims** suit bold lettering and streetwear.

**Curved brims** suit almost everybody.

## Colour

Choose the cap to match the uniform, and the logo to contrast with the cap. White, cream and orange stand out on black, navy and bottle green.

## Using the side and back

A tiny year or name on the side is a nice detail. Do not repeat the main logo there.

## For a team

Caps need no size list, because the strap adjusts. That makes them the fastest group item to organise. You get 15% off from 20 pieces with our [bulk order planner](/bulk-orders).

Caps start from ৳499. Test your logo in the [Design Studio](/design-studio) first.`,
    faqs: [
      ["Do caps fit everybody?", "Most adjustable caps fit most adults. Tell us if you need them for small children or a very large head size."],
      ["Can I put a photo on a cap?", "It is possible, but a photo is hard to recognise at that size. A simple drawing made from the photo usually looks better."],
      ["How should I wash a printed cap?", "By hand, in cool water, with a soft cloth on the print. Let it dry in its shape and do not iron it."],
    ],
  },
  {
    slug: "start-tshirt-brand-bangladesh",
    title: "Starting a T-Shirt Brand in Bangladesh Without Buying Stock",
    description: "A step-by-step plan to start a small T-shirt brand in Bangladesh with samples and pre-orders, including pricing, photos, legal basics and mistakes.",
    excerpt: "Your first problem is not production. It is finding thirty people who want the same shirt.",
    category: "Corporate", cover: `${PHOTO}hoodie_streetwear.webp`, shop: "t-shirts", links: [BULK, ["Branded clothing for new businesses", "/blog/new-business-branded-tshirts-caps"]],
    contentMarkdown: `Many new brands begin with 200 shirts in a bedroom. Begin with one shirt and a question instead.

## 1. Choose a group, not a style

“Streetwear for everyone” is not an idea. “T-shirts for people who cycle to work in Dhaka” is. You know where they meet, what they joke about and what they will share.

## 2. Make three designs

Only three. Show them to people in that group who are not your friends. Ask which one they would pay for, and listen to the silence as well.

## 3. Order samples

Buy one sample of the best design. Wear it, wash it five times and check the neck, the print and the shape. ${FACTS.minimum}

## 4. Take honest photos

Daylight, a real person, a plain wall. Add one close-up of the print and one of the fabric. Write the model’s height and size.

## 5. Take pre-orders

Open orders for seven days. Collect an advance, tell people the delivery date and keep it. Then print what you sold.

## 6. Calculate the price properly

Add garment and print, packaging, delivery, payment charges, returns, advertising and your own time. If the result is higher than a cheap shop, that is normal. You are selling the idea as well.

## 7. Take care of the paperwork

You usually need a trade licence and a tax registration to run a business. Ask a local adviser about your case. Use only artwork that you own. Football clubs, cartoons and film posters belong to somebody.

## Common mistakes

- Ten colours in the first month
- No size chart
- Copying a design that is already popular
- Answering messages after two days

When a design sells, larger quantities cost less. You get 15% off from 20 pieces, and up to 25% can be agreed from 100, through our [bulk order planner](/bulk-orders).`,
    faqs: [
      ["How much money do I need to start?", "You can begin with the cost of one sample and good photos. Take pre-orders before you spend money on stock."],
      ["Can Trynext print my brand’s designs?", "Yes, if you own the artwork or have permission. Start with a sample, then order the quantity you have sold."],
      ["Can I sell shirts with a famous logo?", "No. Club, film and brand logos are protected. Original work is safer and builds your own name."],
    ],
  },
  {
    slug: "bulk-tshirt-discount-explained",
    title: "Bulk T-Shirt Discounts: How 15% and 25% Work at Trynext",
    description: "See how the Trynext bulk discount works from 20 and 100 pieces, with worked examples, what counts towards the total and what changes the price.",
    excerpt: "15% off from 20 pieces. From 100, at least 15% and up to 25%. Here is the arithmetic.",
    category: "Order Tips", cover: `${PHOTO}longsleeve_corporate.webp`, shop: "t-shirts", links: [BULK],
    contentMarkdown: `Group pricing should not be a mystery. This is the whole rule.

## The rule

- **1 to 19 pieces:** normal price
- **20 to 99 pieces:** 15% off
- **100 pieces or more:** at least 15% off, and up to 25% when we agree on it with you

We apply the discount when we confirm your order on WhatsApp. You see the final price before you pay the advance.

## Three examples

These use the current starting price of ৳499 for a T-shirt and ৳825 for a long sleeve. Your product may have a different price.

1. **20 T-shirts:** ৳9,980 becomes ৳8,483.
2. **50 long sleeves:** ৳41,250 becomes about ৳35,063.
3. **120 T-shirts:** ৳59,880 becomes ৳50,898 with 15%. With 25% it would be ৳44,910.

## What can bring you closer to 25%

- One design and one print position for everybody
- One or two garment colours
- A normal delivery date instead of a rush
- A complete list, sent once

## What can add cost

- Different names or numbers on each piece
- A second or third print area
- A hurry-up order
- Delivery to many addresses

## Can we mix products?

Tell us what you want to mix. T-shirts and long sleeves with the same artwork are easy to combine. We confirm how the total counts before you decide.

## If you have 17 people

Check the price of 20. Three spare shirts for late friends may cost you less than you think, because every piece gets the discount.

Enter your number in the [bulk order planner](/bulk-orders). It shows today’s price, the discount and how many pieces you need for the next step.`,
    faqs: [
      ["Is the discount automatic at checkout?", "No. Send your order through the bulk order planner or WhatsApp. We confirm the discounted price there before you pay."],
      ["Does every order of 100 pieces get 25%?", "Not always. It starts at 15% and can go up to 25%, depending on the garment, print and date. We tell you the exact figure."],
      ["Is a sample included?", "You can buy one piece first at the normal price to check the fabric and print. There is no minimum order."],
    ],
  },
];

export const BEAUTY_AND_GIFT_GUIDES = DRAFTS.map(makeGuide);
